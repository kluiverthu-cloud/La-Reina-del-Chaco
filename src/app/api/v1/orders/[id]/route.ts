import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  unauthorizedError,
  notFoundError,
  forbiddenError,
  internalError,
} from "@/lib/utils";

const PATH = "/api/v1/orders";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(`${PATH}/${id}`);
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!order) {
      return notFoundError(`${PATH}/${id}`, "Pedido no encontrado");
    }

    // Verify ownership
    if (order.user_id !== authUser.id) {
      return forbiddenError(`${PATH}/${id}`);
    }

    return successResponse({
      id: order.id,
      order_number: order.order_number,
      user_id: order.user_id,
      guest_email: order.guest_email,
      guest_phone: order.guest_phone,
      status: order.status,
      items: order.items.map((item) => ({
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
      shipping_address: order.shipping_address as object,
      subtotal: order.subtotal,
      shipping_cost: order.shipping_cost,
      total: order.total,
      payment_method: order.payment_method,
      payment_proof_url: order.payment_proof_url,
      payment_verified_at: order.payment_verified_at?.toISOString() || null,
      customer_notes: order.customer_notes,
      admin_notes: order.admin_notes,
      created_at: order.created_at.toISOString(),
      updated_at: order.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Get order error:", error);
    return internalError(PATH);
  }
}
