import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  internalError,
  parsePaginationParams,
  calculatePagination,
  calculateOffset,
} from "@/lib/utils";
import { ProductFiltersSchema } from "@/lib/validations";
import { HoneyType, Prisma } from "@prisma/client";

const PATH = "/api/v1/products";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse filters
    const filtersResult = ProductFiltersSchema.safeParse({
      honey_type: searchParams.get("honey_type"),
      min_price: searchParams.get("min_price"),
      max_price: searchParams.get("max_price"),
      is_featured: searchParams.get("is_featured"),
      search: searchParams.get("search"),
      sort_by: searchParams.get("sort_by"),
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });

    const filters = filtersResult.success
      ? filtersResult.data
      : { page: 1, limit: 12 };

    const { page, limit } = parsePaginationParams(
      new URLSearchParams({
        page: String(filters.page),
        limit: String(filters.limit),
      })
    );

    // Build where clause
    const where: Prisma.ProductWhereInput = {
      is_active: true,
      deleted_at: null,
    };

    if (filters.honey_type) {
      where.honey_type = filters.honey_type as HoneyType;
    }

    if (filters.is_featured !== undefined) {
      where.is_featured = filters.is_featured;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { description: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    // If filtering by price, we need to filter products that have variants in the price range
    if (filters.min_price !== undefined || filters.max_price !== undefined) {
      where.variants = {
        some: {
          is_active: true,
          ...(filters.min_price !== undefined && {
            price: { gte: filters.min_price },
          }),
          ...(filters.max_price !== undefined && {
            price: { lte: filters.max_price },
          }),
        },
      };
    }

    // Build order by
    let orderBy: Prisma.ProductOrderByWithRelationInput = { created_at: "desc" };

    switch (filters.sort_by) {
      case "name_asc":
        orderBy = { name: "asc" };
        break;
      case "name_desc":
        orderBy = { name: "desc" };
        break;
      // Price sorting requires a different approach since it's in variants
      case "price_asc":
      case "price_desc":
        // We'll sort in memory after fetching
        orderBy = { created_at: "desc" };
        break;
      case "created_at_desc":
      default:
        orderBy = { created_at: "desc" };
        break;
    }

    // Count total
    const total = await prisma.product.count({ where });

    // Get products with variants and images
    const products = await prisma.product.findMany({
      where,
      include: {
        variants: {
          orderBy: { price: "asc" },
        },
        images: {
          take: 1,
        },
      },
      orderBy,
      skip: calculateOffset(page, limit),
      take: limit,
    });

    // Transform to list items
    let items = products.map((product) => {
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

    // Sort by price if requested
    if (filters.sort_by === "price_asc") {
      items = items.sort((a, b) => a.min_price - b.min_price);
    } else if (filters.sort_by === "price_desc") {
      items = items.sort((a, b) => b.max_price - a.max_price);
    }

    return successResponse({
      items,
      pagination: calculatePagination(total, page, limit),
    });
  } catch (error) {
    console.error("Get products error:", error);
    return internalError(PATH);
  }
}
