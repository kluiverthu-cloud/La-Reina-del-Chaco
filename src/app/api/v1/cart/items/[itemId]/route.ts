import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  validationError,
  notFoundError,
  forbiddenError,
  businessError,
  internalError,
  ErrorCodes,
} from "@/lib/utils";
import { UpdateCartItemSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/cart/items";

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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const authUser = await getAuthUser();
    const sessionId = request.headers.get("X-Session-ID");

    const body = await request.json();

    // Validate input
    const result = UpdateCartItemSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${itemId}`, formatZodErrors(result.error));
    }

    const { quantity } = result.data;

    // Get cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        variant: true,
      },
    });

    if (!cartItem) {
      return notFoundError(`${PATH}/${itemId}`, "Item de carrito no encontrado");
    }

    // Verify ownership
    const isOwner =
      (authUser && cartItem.cart.user_id === authUser.id) ||
      (!authUser && cartItem.cart.session_id === sessionId);

    if (!isOwner) {
      return forbiddenError(`${PATH}/${itemId}`);
    }

    // Check stock
    if (cartItem.variant.stock < quantity) {
      return businessError(
        ErrorCodes.BIZ_INSUFFICIENT_STOCK,
        `Stock insuficiente. Disponible: ${cartItem.variant.stock} unidades`,
        `${PATH}/${itemId}`
      );
    }

    // Update item
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    // Get updated cart
    const updatedCart = await getCartWithItems(cartItem.cart_id);

    return successResponse(formatCartResponse(updatedCart));
  } catch (error) {
    console.error("Update cart item error:", error);
    return internalError(PATH);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const authUser = await getAuthUser();
    const sessionId = request.headers.get("X-Session-ID");

    // Get cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!cartItem) {
      return notFoundError(`${PATH}/${itemId}`, "Item de carrito no encontrado");
    }

    // Verify ownership
    const isOwner =
      (authUser && cartItem.cart.user_id === authUser.id) ||
      (!authUser && cartItem.cart.session_id === sessionId);

    if (!isOwner) {
      return forbiddenError(`${PATH}/${itemId}`);
    }

    // Delete item
    await prisma.cartItem.delete({
      where: { id: itemId },
    });

    // Get updated cart
    const updatedCart = await getCartWithItems(cartItem.cart_id);

    return successResponse(formatCartResponse(updatedCart));
  } catch (error) {
    console.error("Delete cart item error:", error);
    return internalError(PATH);
  }
}
