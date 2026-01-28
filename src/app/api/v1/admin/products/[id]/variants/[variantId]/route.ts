import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  conflictError,
  internalError,
} from "@/lib/utils";
import { UpdateVariantSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/products";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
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
    const { id, variantId } = await params;
    const body = await request.json();

    const result = UpdateVariantSchema.safeParse(body);
    if (!result.success) {
      return validationError(
        `${PATH}/${id}/variants/${variantId}`,
        formatZodErrors(result.error)
      );
    }

    // Check if variant exists and belongs to product
    const existingVariant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        product_id: id,
      },
    });

    if (!existingVariant) {
      return notFoundError(
        `${PATH}/${id}/variants/${variantId}`,
        "Variante no encontrada"
      );
    }

    const { name, weight_grams, price, compare_at_price, sku, stock, is_active } =
      result.data;

    // If SKU changed, check uniqueness
    if (sku && sku !== existingVariant.sku) {
      const existingSku = await prisma.productVariant.findUnique({
        where: { sku },
      });

      if (existingSku) {
        return conflictError(
          `${PATH}/${id}/variants/${variantId}`,
          "El SKU ya existe"
        );
      }
    }

    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: {
        ...(name !== undefined && { name }),
        ...(weight_grams !== undefined && { weight_grams }),
        ...(price !== undefined && { price }),
        ...(compare_at_price !== undefined && { compare_at_price }),
        ...(sku !== undefined && { sku }),
        ...(stock !== undefined && { stock }),
        ...(is_active !== undefined && { is_active }),
      },
    });

    return successResponse({
      id: variant.id,
      product_id: variant.product_id,
      name: variant.name,
      weight_grams: variant.weight_grams,
      price: variant.price,
      compare_at_price: variant.compare_at_price,
      sku: variant.sku,
      stock: variant.stock,
      is_active: variant.is_active,
    });
  } catch (error) {
    console.error("Admin update variant error:", error);
    return internalError(PATH);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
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
    const { id, variantId } = await params;

    // Check if variant exists and belongs to product
    const existingVariant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        product_id: id,
      },
    });

    if (!existingVariant) {
      return notFoundError(
        `${PATH}/${id}/variants/${variantId}`,
        "Variante no encontrada"
      );
    }

    await prisma.productVariant.delete({
      where: { id: variantId },
    });

    return successResponse({ message: "Variante eliminada exitosamente" });
  } catch (error) {
    console.error("Admin delete variant error:", error);
    return internalError(PATH);
  }
}
