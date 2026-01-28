import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  notFoundError,
  forbiddenError,
  businessError,
  internalError,
  ErrorCodes,
} from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

const PATH = "/api/v1/orders";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser();

    // Get order
    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return notFoundError(`${PATH}/${id}/payment-proof`, "Pedido no encontrado");
    }

    // For authenticated users, verify ownership
    if (authUser && order.user_id && order.user_id !== authUser.id) {
      return forbiddenError(`${PATH}/${id}/payment-proof`);
    }

    // For guest orders, allow upload based on order existence
    // (In production, you might want to verify via email/order number)
    if (!authUser && order.user_id) {
      return unauthorizedError(`${PATH}/${id}/payment-proof`);
    }

    // Check if order can receive payment proof
    if (!["PENDING", "AWAITING_PAYMENT"].includes(order.status)) {
      return businessError(
        ErrorCodes.BIZ_ORDER_NOT_MODIFIABLE,
        "El pedido no puede recibir comprobantes en su estado actual",
        `${PATH}/${id}/payment-proof`
      );
    }

    // Get form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return validationError(`${PATH}/${id}/payment-proof`, {
        file: ["El archivo es requerido"],
      });
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      return validationError(`${PATH}/${id}/payment-proof`, {
        file: ["Formato no permitido. Use JPG, PNG, WEBP o PDF"],
      });
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return validationError(`${PATH}/${id}/payment-proof`, {
        file: ["El archivo excede el tamaño máximo de 10MB"],
      });
    }

    // Upload to Supabase Storage
    const supabase = await createSupabaseAdminClient();
    const fileExt = file.name.split(".").pop();
    const fileName = `${order.order_number}/${uuidv4()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return internalError(`${PATH}/${id}/payment-proof`);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(uploadData.path);

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        payment_proof_url: urlData.publicUrl,
        status: "AWAITING_PAYMENT",
      },
      include: {
        items: true,
      },
    });

    return successResponse({
      id: updatedOrder.id,
      order_number: updatedOrder.order_number,
      user_id: updatedOrder.user_id,
      guest_email: updatedOrder.guest_email,
      guest_phone: updatedOrder.guest_phone,
      status: updatedOrder.status,
      items: updatedOrder.items.map((item) => ({
        id: item.id,
        variant_id: item.variant_id,
        product_name: item.product_name,
        variant_name: item.variant_name,
        product_image: item.product_image,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
      })),
      shipping_address: updatedOrder.shipping_address as object,
      subtotal: updatedOrder.subtotal,
      shipping_cost: updatedOrder.shipping_cost,
      total: updatedOrder.total,
      payment_method: updatedOrder.payment_method,
      payment_proof_url: updatedOrder.payment_proof_url,
      payment_verified_at: updatedOrder.payment_verified_at?.toISOString() || null,
      customer_notes: updatedOrder.customer_notes,
      admin_notes: updatedOrder.admin_notes,
      created_at: updatedOrder.created_at.toISOString(),
      updated_at: updatedOrder.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Upload payment proof error:", error);
    return internalError(`${PATH}/payment-proof`);
  }
}
