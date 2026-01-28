import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  unauthorizedError,
  forbiddenError,
  internalError,
  parsePaginationParams,
  calculatePagination,
  calculateOffset,
} from "@/lib/utils";
import { OrderStatus } from "@prisma/client";

const PATH = "/api/v1/admin/orders";

export async function GET(request: NextRequest) {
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
    const { page, limit } = parsePaginationParams(request.nextUrl.searchParams);
    const statusFilter = request.nextUrl.searchParams.get("status");

    const where = statusFilter
      ? { status: statusFilter as OrderStatus }
      : {};

    const total = await prisma.order.count({ where });

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        user: {
          select: {
            email: true,
            profile: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
      skip: calculateOffset(page, limit),
      take: limit,
    });

    const items = orders.map((order) => ({
      id: order.id,
      order_number: order.order_number,
      user_id: order.user_id,
      guest_email: order.guest_email,
      guest_phone: order.guest_phone,
      customer_name: order.user?.profile
        ? `${order.user.profile.first_name} ${order.user.profile.last_name}`
        : order.guest_email || "Invitado",
      customer_email: order.user?.email || order.guest_email,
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
    }));

    return successResponse({
      items,
      pagination: calculatePagination(total, page, limit),
    });
  } catch (error) {
    console.error("Admin get orders error:", error);
    return internalError(PATH);
  }
}
