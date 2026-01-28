import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  validationError,
  notFoundError,
  businessError,
  internalError,
  ErrorCodes,
} from "@/lib/utils";
import { AddToCartSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/cart/items";

async function getOrCreateCart(userId: string | null, sessionId: string | null) {
  if (userId) {
    let cart = await prisma.cart.findFirst({
      where: { user_id: userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { user_id: userId },
      });
    }

    return cart;
  }

  if (sessionId) {
    let cart = await prisma.cart.findFirst({
      where: { session_id: sessionId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { session_id: sessionId },
      });
    }

    return cart;
  }

  return null;
}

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
    const sessionId = request.headers.get("X-Session-ID");

    const body = await request.json();

    // Validate input
    const result = AddToCartSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { variant_id, quantity } = result.data;

    // Get variant
    const variant = await prisma.productVariant.findUnique({
      where: { id: variant_id },
      include: { product: true },
    });

    if (!variant || !variant.is_active || !variant.product.is_active) {
      return notFoundError(PATH, "Variante de producto no encontrada");
    }

    // Check stock
    if (variant.stock < quantity) {
      return businessError(
        ErrorCodes.BIZ_INSUFFICIENT_STOCK,
        `Stock insuficiente. Disponible: ${variant.stock} unidades`,
        PATH
      );
    }

    // Get or create cart
    const cart = await getOrCreateCart(
      authUser?.id || null,
      !authUser ? sessionId : null
    );

    if (!cart) {
      return validationError(PATH, {
        session: ["Se requiere sesión o autenticación"],
      });
    }

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cart_id: cart.id,
        variant_id: variant_id,
      },
    });

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;

      if (variant.stock < newQuantity) {
        return businessError(
          ErrorCodes.BIZ_INSUFFICIENT_STOCK,
          `Stock insuficiente. Disponible: ${variant.stock} unidades`,
          PATH
        );
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      // Create new item
      await prisma.cartItem.create({
        data: {
          cart_id: cart.id,
          variant_id: variant_id,
          quantity,
          unit_price: variant.price,
        },
      });
    }

    // Get updated cart
    const updatedCart = await getCartWithItems(cart.id);

    return successResponse(formatCartResponse(updatedCart), 201);
  } catch (error) {
    console.error("Add to cart error:", error);
    return internalError(PATH);
  }
}
