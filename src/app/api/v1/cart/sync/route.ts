import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  internalError,
} from "@/lib/utils";
import { SyncCartSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/cart/sync";

async function getCartWithItems(cartId: string) {
  return prisma.cart.findUnique({
    where: { id: cartId },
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
}

function formatCartResponse(cart: Awaited<ReturnType<typeof getCartWithItems>>) {
  if (!cart) {
    return {
      id: "",
      user_id: null,
      session_id: null,
      items: [],
      subtotal: 0,
      total_items: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  const items = cart.items.map((item) => ({
    id: item.id,
    variant_id: item.variant_id,
    variant: {
      id: item.variant.id,
      name: item.variant.name,
      product_id: item.variant.product_id,
      product_name: item.variant.product.name,
      product_slug: item.variant.product.slug,
      product_image: item.variant.product.images[0]?.url || null,
      price: item.variant.price,
      stock: item.variant.stock,
    },
    quantity: item.quantity,
    unit_price: item.unit_price,
    subtotal: item.quantity * item.unit_price,
  }));

  const subtotal = items.reduce((acc, item) => acc + item.subtotal, 0);
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return {
    id: cart.id,
    user_id: cart.user_id,
    session_id: cart.session_id,
    items,
    subtotal,
    total_items: totalItems,
    created_at: cart.created_at.toISOString(),
    updated_at: cart.updated_at.toISOString(),
  };
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const body = await request.json();

    // Validate input
    const result = SyncCartSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { items } = result.data;

    // Get or create user's cart
    let cart = await prisma.cart.findFirst({
      where: { user_id: authUser.id },
      include: { items: true },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { user_id: authUser.id },
        include: { items: true },
      });
    }

    // Process each item from localStorage
    for (const localItem of items) {
      // Get variant
      const variant = await prisma.productVariant.findUnique({
        where: { id: localItem.variant_id },
        include: { product: true },
      });

      if (!variant || !variant.is_active || !variant.product.is_active) {
        continue; // Skip invalid variants
      }

      // Check if item exists in cart
      const existingItem = cart.items.find(
        (item) => item.variant_id === localItem.variant_id
      );

      if (existingItem) {
        // Merge quantities (take max to not lose items)
        const newQuantity = Math.max(
          existingItem.quantity,
          localItem.quantity
        );
        const finalQuantity = Math.min(newQuantity, variant.stock);

        if (finalQuantity > 0) {
          await prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: finalQuantity },
          });
        }
      } else {
        // Add new item
        const quantity = Math.min(localItem.quantity, variant.stock);

        if (quantity > 0) {
          await prisma.cartItem.create({
            data: {
              cart_id: cart.id,
              variant_id: localItem.variant_id,
              quantity,
              unit_price: variant.price,
            },
          });
        }
      }
    }

    // Get updated cart
    const updatedCart = await getCartWithItems(cart.id);

    return successResponse(formatCartResponse(updatedCart));
  } catch (error) {
    console.error("Sync cart error:", error);
    return internalError(PATH);
  }
}
