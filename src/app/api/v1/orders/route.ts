import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  createdResponse,
  validationError,
  unauthorizedError,
  notFoundError,
  businessError,
  internalError,
  parsePaginationParams,
  calculatePagination,
  calculateOffset,
  generateOrderNumber,
  ErrorCodes,
} from "@/lib/utils";
import { CreateOrderSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/orders";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const { page, limit } = parsePaginationParams(request.nextUrl.searchParams);

    // Count total orders
    const total = await prisma.order.count({
      where: { user_id: authUser.id },
    });

    // Get orders
    const orders = await prisma.order.findMany({
      where: { user_id: authUser.id },
      include: {
        items: true,
      },
      orderBy: { created_at: "desc" },
      skip: calculateOffset(page, limit),
      take: limit,
    });

    const items = orders.map((order) => ({
      id: order.id,
      order_number: order.order_number,
      status: order.status,
      total: order.total,
      total_items: order.items.reduce((acc, item) => acc + item.quantity, 0),
      payment_method: order.payment_method,
      has_payment_proof: !!order.payment_proof_url,
      created_at: order.created_at.toISOString(),
    }));

    return successResponse({
      items,
      pagination: calculatePagination(total, page, limit),
    });
  } catch (error) {
    console.error("Get orders error:", error);
    return internalError(PATH);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const body = await request.json();

    // Validate input
    const result = CreateOrderSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { shipping_address_id, payment_method, payment_proof_url, customer_notes } = result.data;

    // Get user's cart
    const cart = await prisma.cart.findFirst({
      where: { user_id: authUser.id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: {
                      where: { is_main: true },
                      take: 1,
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return businessError(
        ErrorCodes.BIZ_CART_EMPTY,
        "El carrito está vacío",
        PATH
      );
    }

    // Get shipping address
    const address = await prisma.address.findFirst({
      where: {
        id: shipping_address_id,
        user_id: authUser.id,
      },
    });

    if (!address) {
      return notFoundError(PATH, "Dirección de envío no encontrada");
    }

    // Verify stock for all items
    for (const item of cart.items) {
      if (item.variant.stock < item.quantity) {
        return businessError(
          ErrorCodes.BIZ_INSUFFICIENT_STOCK,
          `Stock insuficiente para ${item.variant.product.name} (${item.variant.name}). Disponible: ${item.variant.stock}`,
          PATH
        );
      }
    }

    // Get shipping rate
    const shippingRate = await prisma.shippingRate.findFirst({
      where: {
        city: address.city,
        is_active: true,
      },
    });

    const shippingCost = shippingRate?.cost || 0;

    // Calculate totals
    const subtotal = cart.items.reduce(
      (acc, item) => acc + item.unit_price * item.quantity,
      0
    );
    const total = subtotal + shippingCost;

    // Create order in transaction (including order number generation to avoid race conditions)
    const currentYear = new Date().getFullYear();

    const order = await prisma.$transaction(async (tx) => {
      // Get or create order sequence for current year - inside transaction
      let sequence = await tx.orderSequence.findUnique({
        where: { id: "order_seq" },
      });

      if (!sequence) {
        sequence = await tx.orderSequence.create({
          data: {
            id: "order_seq",
            year: currentYear,
            counter: 1,
          },
        });
      } else if (sequence.year !== currentYear) {
        // Reset counter for new year
        sequence = await tx.orderSequence.update({
          where: { id: "order_seq" },
          data: {
            year: currentYear,
            counter: 1,
          },
        });
      } else {
        // Increment counter
        sequence = await tx.orderSequence.update({
          where: { id: "order_seq" },
          data: {
            counter: { increment: 1 },
          },
        });
      }

      const orderNumber = generateOrderNumber(currentYear, sequence.counter);
      // Create order
      const newOrder = await tx.order.create({
        data: {
          order_number: orderNumber,
          user_id: authUser.id,
          status: "PENDING",
          shipping_address: {
            recipient_name: address.recipient_name,
            phone: address.phone,
            city: address.city,
            address: address.address,
            reference: address.reference,
            gps_latitude: address.gps_latitude,
            gps_longitude: address.gps_longitude,
          },
          subtotal,
          shipping_cost: shippingCost,
          total,
          payment_method,
          payment_proof_url: payment_proof_url || null,
          customer_notes: customer_notes || null,
          items: {
            create: cart.items.map((item) => ({
              variant_id: item.variant_id,
              product_name: item.variant.product.name,
              variant_name: item.variant.name,
              product_image: item.variant.product.images[0]?.url || null,
              sku: item.variant.sku,
              quantity: item.quantity,
              unit_price: item.unit_price,
              subtotal: item.quantity * item.unit_price,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // Update stock
      for (const item of cart.items) {
        await tx.productVariant.update({
          where: { id: item.variant_id },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cart_id: cart.id },
      });

      return newOrder;
    });

    return createdResponse({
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
    console.error("Create order error:", error);
    return internalError(PATH);
  }
}
