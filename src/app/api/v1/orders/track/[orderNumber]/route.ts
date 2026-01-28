import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  validationError,
  notFoundError,
  internalError,
} from "@/lib/utils";

const PATH = "/api/v1/orders/track";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const email = request.nextUrl.searchParams.get("email");

    // Email is required for security
    if (!email) {
      return validationError(`${PATH}/${orderNumber}`, {
        email: ["El email es requerido para rastrear el pedido"],
      });
    }

    // Find order
    const order = await prisma.order.findUnique({
      where: { order_number: orderNumber },
      include: {
        items: true,
        user: {
          select: { email: true },
        },
      },
    });

    if (!order) {
      return notFoundError(`${PATH}/${orderNumber}`, "Pedido no encontrado");
    }

    // Verify email matches
    const orderEmail = order.guest_email || order.user?.email;
    if (orderEmail?.toLowerCase() !== email.toLowerCase()) {
      return notFoundError(`${PATH}/${orderNumber}`, "Pedido no encontrado");
    }

    // Return limited info for tracking
    return successResponse({
      order_number: order.order_number,
      status: order.status,
      items: order.items.map((item) => ({
        product_name: item.product_name,
        variant_name: item.variant_name,
        quantity: item.quantity,
      })),
      shipping_address: {
        city: (order.shipping_address as { city: string }).city,
        recipient_name: (order.shipping_address as { recipient_name: string }).recipient_name,
      },
      total: order.total,
      payment_method: order.payment_method,
      has_payment_proof: !!order.payment_proof_url,
      created_at: order.created_at.toISOString(),
      updated_at: order.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Track order error:", error);
    return internalError(PATH);
  }
}
