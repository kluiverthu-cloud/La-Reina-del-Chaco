import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  createdResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  internalError,
  generateSlug,
  parsePaginationParams,
  calculatePagination,
  calculateOffset,
} from "@/lib/utils";
import { CreateProductSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/products";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    return internalError(PATH);
  }

  try {
    const { page, limit } = parsePaginationParams(request.nextUrl.searchParams);
    const includeDeleted = request.nextUrl.searchParams.get("include_deleted") === "true";

    const where = includeDeleted ? {} : { deleted_at: null };

    const total = await prisma.product.count({ where });

    const products = await prisma.product.findMany({
      where,
      include: {
        variants: {
          orderBy: { weight_grams: "asc" },
        },
        images: {
          orderBy: { position: "asc" },
        },
      },
      orderBy: { created_at: "desc" },
      skip: calculateOffset(page, limit),
      take: limit,
    });

    const items = products.map((product) => ({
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
      deleted_at: product.deleted_at?.toISOString() || null,
    }));

    return successResponse({
      items,
      pagination: calculatePagination(total, page, limit),
    });
  } catch (error) {
    console.error("Admin get products error:", error);
    return internalError(PATH);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    return internalError(PATH);
  }

  try {
    const body = await request.json();

    const result = CreateProductSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { name, description, honey_type, is_active, is_featured } = result.data;

    // Generate unique slug
    let slug = generateSlug(name);
    let slugExists = await prisma.product.findUnique({ where: { slug } });
    let counter = 1;

    while (slugExists) {
      slug = `${generateSlug(name)}-${counter}`;
      slugExists = await prisma.product.findUnique({ where: { slug } });
      counter++;
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        honey_type,
        is_active: is_active ?? true,
        is_featured: is_featured ?? false,
      },
      include: {
        variants: true,
        images: true,
      },
    });

    return createdResponse({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      honey_type: product.honey_type,
      is_active: product.is_active,
      is_featured: product.is_featured,
      variants: [],
      images: [],
      created_at: product.created_at.toISOString(),
      updated_at: product.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Admin create product error:", error);
    return internalError(PATH);
  }
}
