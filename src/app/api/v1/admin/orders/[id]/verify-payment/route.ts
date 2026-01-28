import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  businessError,
  internalError,
  ErrorCodes,
} from "@/lib/utils";

const PATH = "/api/v1/admin/orders";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    return internalError(PATH);
  }

  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return notFoundError(`${PATH}/${id}/verify-payment`, "Pedido no encontrado");
    }

    // Check if payment proof exists
    if (!order.payment_proof_url) {
      return businessError(
        ErrorCodes.BIZ_ORDER_NOT_MODIFIABLE,
        "El pedido no tiene comprobante de pago",
        `${PATH}/${id}/verify-payment`
      );
    }

    // Check if already verified
    if (order.payment_verified_at) {
      return businessError(
        ErrorCodes.BIZ_ORDER_NOT_MODIFIABLE,
        "El pago ya ha sido verificado",
        `${PATH}/${id}/verify-payment`
      );
    }

    // Check order status
    if (!["PENDING", "AWAITING_PAYMENT"].includes(order.status)) {
      return businessError(
        ErrorCodes.BIZ_INVALID_STATUS_TRANSITION,
        "El pedido no puede ser verificado en su estado actual",
        `${PATH}/${id}/verify-payment`
      );
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: "PAID",
        payment_verified_at: new Date(),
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
    console.error("Admin verify payment error:", error);
    return internalError(PATH);
  }
}
