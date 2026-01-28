import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { successResponse, internalError } from "@/lib/utils";

const PATH = "/api/v1/cart";

async function getOrCreateCart(userId: string | null, sessionId: string | null) {
  if (userId) {
    // Authenticated user - find or create cart by user_id
    let cart = await prisma.cart.findFirst({
      where: { user_id: userId },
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

    if (!cart) {
      cart = await prisma.cart.create({
        data: { user_id: userId },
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

    return cart;
  }

  if (sessionId) {
    // Guest user - find or create cart by session_id
    let cart = await prisma.cart.findFirst({
      where: { session_id: sessionId },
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

    if (!cart) {
      cart = await prisma.cart.create({
        data: { session_id: sessionId },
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

    return cart;
  }

  return null;
}

function formatCartResponse(cart: Awaited<ReturnType<typeof getOrCreateCart>>) {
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

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    const sessionId = request.headers.get("X-Session-ID");

    const cart = await getOrCreateCart(
      authUser?.id || null,
      !authUser ? sessionId : null
    );

    return successResponse(formatCartResponse(cart));
  } catch (error) {
    console.error("Get cart error:", error);
    return internalError(PATH);
  }
}

export { getOrCreateCart, formatCartResponse };
