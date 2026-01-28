import { prisma } from "@/lib/prisma";
import { successResponse, internalError } from "@/lib/utils";

const PATH = "/api/v1/products/featured";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: {
        is_active: true,
        is_featured: true,
        deleted_at: null,
      },
      include: {
        variants: {
          orderBy: { price: "asc" },
        },
        images: {
          take: 1,
        },
      },
      orderBy: { created_at: "desc" },
      take: 8, // Limit featured products
    });

    const items = products.map((product) => {
      const prices = product.variants.map((v) => v.price);
      const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
      const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
      const hasStock = product.variants.some((v) => v.stock > 0);
      const mainImage = product.images[0]?.url || null;

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        honey_type: product.honey_type,
        min_price: minPrice,
        max_price: maxPrice,
        main_image: mainImage,
        is_featured: product.is_featured,
        has_stock: hasStock,
      };
    });

    return successResponse({ items });
  } catch (error) {
    console.error("Get featured products error:", error);
    return internalError(PATH);
  }
}
