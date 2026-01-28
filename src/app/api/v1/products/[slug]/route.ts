import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, notFoundError, internalError } from "@/lib/utils";

const PATH = "/api/v1/products";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findFirst({
      where: {
        slug,
        is_active: true,
        deleted_at: null,
      },
      include: {
        variants: {
          where: { is_active: true },
          orderBy: { weight_grams: "asc" },
        },
        images: {
          orderBy: { position: "asc" },
        },
      },
    });

    if (!product) {
      return notFoundError(`${PATH}/${slug}`, "Producto no encontrado");
    }

    return successResponse({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      honey_type: product.honey_type,
      is_active: product.is_active,
      is_featured: product.is_featured,
      variants: product.variants.map((v) => ({
        id: v.id,
        product_id: v.product_id,
        name: v.name,
        weight_grams: v.weight_grams,
        price: v.price,
        compare_at_price: v.compare_at_price,
        sku: v.sku,
        stock: v.stock,
        is_active: v.is_active,
      })),
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        alt_text: img.alt_text,
        position: img.position,
        is_main: img.is_main,
      })),
      created_at: product.created_at.toISOString(),
      updated_at: product.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Get product error:", error);
    return internalError(PATH);
  }
}
