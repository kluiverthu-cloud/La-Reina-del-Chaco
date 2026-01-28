import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  internalError,
} from "@/lib/utils";
import { UpdateOrderAdminSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/orders";

export async function GET(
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
      include: {
        items: true,
        user: {
          select: {
            email: true,
            profile: {
              select: {
                first_name: true,
                last_name: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return notFoundError(`${PATH}/${id}`, "Pedido no encontrado");
    }

    return successResponse({
      id: order.id,
      order_number: order.order_number,
      user_id: order.user_id,
      guest_email: order.guest_email,
      guest_phone: order.guest_phone,
      customer_name: order.user?.profile
        ? `${order.user.profile.first_name} ${order.user.profile.last_name}`
        : order.guest_email || "Invitado",
      customer_email: order.user?.email || order.guest_email,
      customer_phone: order.user?.profile?.phone || order.guest_phone,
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
    console.error("Admin get order error:", error);
    return internalError(PATH);
  }
}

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
    const body = await request.json();

    const result = UpdateOrderAdminSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${id}`, formatZodErrors(result.error));
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id },
    });

    if (!existingOrder) {
      return notFoundError(`${PATH}/${id}`, "Pedido no encontrado");
    }

    const { status, admin_notes } = result.data;

    const order = await prisma.order.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(admin_notes !== undefined && { admin_notes }),
      },
      include: {
        items: true,
      },
    });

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
    console.error("Admin update order error:", error);
    return internalError(PATH);
  }
}
