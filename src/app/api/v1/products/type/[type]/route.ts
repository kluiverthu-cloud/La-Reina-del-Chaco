import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  validationError,
  internalError,
  parsePaginationParams,
  calculatePagination,
  calculateOffset,
} from "@/lib/utils";
import { HoneyTypeSchema } from "@/lib/validations";
import { HoneyType } from "@prisma/client";

const PATH = "/api/v1/products/type";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params;

    // Validate honey type
    const typeResult = HoneyTypeSchema.safeParse(type);
    if (!typeResult.success) {
      return validationError(`${PATH}/${type}`, {
        type: ["Tipo de miel inválido"],
      });
    }

    const honeyType = typeResult.data as HoneyType;
    const { page, limit } = parsePaginationParams(request.nextUrl.searchParams);

    // Count total
    const total = await prisma.product.count({
      where: {
        honey_type: honeyType,
        is_active: true,
        deleted_at: null,
      },
    });

    // Get products
    const products = await prisma.product.findMany({
      where: {
        honey_type: honeyType,
        is_active: true,
        deleted_at: null,
      },
      include: {
        variants: {
          where: { is_active: true },
          orderBy: { price: "asc" },
        },
        images: {
          where: { is_main: true },
          take: 1,
        },
      },
      orderBy: { created_at: "desc" },
      skip: calculateOffset(page, limit),
      take: limit,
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

    return successResponse({
      items,
      pagination: calculatePagination(total, page, limit),
    });
  } catch (error) {
    console.error("Get products by type error:", error);
    return internalError(PATH);
  }
}
