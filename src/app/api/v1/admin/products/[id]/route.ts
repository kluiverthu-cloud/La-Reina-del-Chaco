import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  internalError,
  generateSlug,
} from "@/lib/utils";
import { UpdateProductSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/products";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        variants: {
          orderBy: { weight_grams: "asc" },
        },
        images: {
          orderBy: { position: "asc" },
        },
      },
    });

    if (!product) {
      return notFoundError(`${PATH}/${id}`, "Producto no encontrado");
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
      deleted_at: product.deleted_at?.toISOString() || null,
    });
  } catch (error) {
    console.error("Admin get product error:", error);
    return internalError(PATH);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;
    const body = await request.json();

    const result = UpdateProductSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${id}`, formatZodErrors(result.error));
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return notFoundError(`${PATH}/${id}`, "Producto no encontrado");
    }

    const { name, description, honey_type, is_active, is_featured } = result.data;

    // If name changed, update slug
    let slug = existingProduct.slug;
    if (name && name !== existingProduct.name) {
      slug = generateSlug(name);
      let slugExists = await prisma.product.findFirst({
        where: { slug, id: { not: id } },
      });
      let counter = 1;

      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await prisma.product.findFirst({
          where: { slug, id: { not: id } },
        });
        counter++;
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(name !== undefined && { slug }),
        ...(description !== undefined && { description }),
        ...(honey_type !== undefined && { honey_type }),
        ...(is_active !== undefined && { is_active }),
        ...(is_featured !== undefined && { is_featured }),
      },
      include: {
        variants: {
          orderBy: { weight_grams: "asc" },
        },
        images: {
          orderBy: { position: "asc" },
        },
      },
    });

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
    console.error("Admin update product error:", error);
    return internalError(PATH);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return notFoundError(`${PATH}/${id}`, "Producto no encontrado");
    }

    // Soft delete
    await prisma.product.update({
      where: { id },
      data: {
        deleted_at: new Date(),
        is_active: false,
      },
    });

    return successResponse({ message: "Producto eliminado exitosamente" });
  } catch (error) {
    console.error("Admin delete product error:", error);
    return internalError(PATH);
  }
}
