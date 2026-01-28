import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createdResponse,
  validationError,
  businessError,
  internalError,
  generateOrderNumber,
  ErrorCodes,
} from "@/lib/utils";
import { CreateGuestOrderSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/orders/guest";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const result = CreateGuestOrderSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const {
      guest_email,
      guest_phone,
      shipping_address,
      payment_method,
      customer_notes,
      items,
    } = result.data;

    if (!items || items.length === 0) {
      return businessError(
        ErrorCodes.BIZ_CART_EMPTY,
        "No hay items en el pedido",
        PATH
      );
    }

    // Get variants and verify stock
    const variantIds = items.map((item) => item.variant_id);
    const variants = await prisma.productVariant.findMany({
      where: {
        id: { in: variantIds },
        is_active: true,
      },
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
    });

    // Create a map for quick lookup
    const variantMap = new Map(variants.map((v) => [v.id, v]));

    // Verify all items and check stock
    for (const item of items) {
      const variant = variantMap.get(item.variant_id);

      if (!variant || !variant.product.is_active) {
        return businessError(
          ErrorCodes.BIZ_INSUFFICIENT_STOCK,
          `Producto no disponible`,
          PATH
        );
      }

      if (variant.stock < item.quantity) {
        return businessError(
          ErrorCodes.BIZ_INSUFFICIENT_STOCK,
          `Stock insuficiente para ${variant.product.name} (${variant.name}). Disponible: ${variant.stock}`,
          PATH
        );
      }
    }

    // Get shipping rate
    const shippingRate = await prisma.shippingRate.findFirst({
      where: {
        city: shipping_address.city,
        is_active: true,
      },
    });

    const shippingCost = shippingRate?.cost || 0;

    // Calculate totals
    const subtotal = items.reduce((acc, item) => {
      const variant = variantMap.get(item.variant_id)!;
      return acc + variant.price * item.quantity;
    }, 0);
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
          user_id: null,
          guest_email,
          guest_phone,
          status: "PENDING",
          shipping_address: {
            recipient_name: shipping_address.recipient_name,
            phone: shipping_address.phone,
            city: shipping_address.city,
            address: shipping_address.address,
            reference: shipping_address.reference || null,
            gps_latitude: shipping_address.gps_latitude || null,
            gps_longitude: shipping_address.gps_longitude || null,
          },
          subtotal,
          shipping_cost: shippingCost,
          total,
          payment_method,
          customer_notes: customer_notes || null,
          items: {
            create: items.map((item) => {
              const variant = variantMap.get(item.variant_id)!;
              return {
                variant_id: item.variant_id,
                product_name: variant.product.name,
                variant_name: variant.name,
                product_image: variant.product.images[0]?.url || null,
                sku: variant.sku,
                quantity: item.quantity,
                unit_price: variant.price,
                subtotal: item.quantity * variant.price,
              };
            }),
          },
        },
        include: {
          items: true,
        },
      });

      // Update stock
      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variant_id },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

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
      payment_verified_at: null,
      customer_notes: order.customer_notes,
      admin_notes: order.admin_notes,
      created_at: order.created_at.toISOString(),
      updated_at: order.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Create guest order error:", error);
    return internalError(PATH);
  }
}
