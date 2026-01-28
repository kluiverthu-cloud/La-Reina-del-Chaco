import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  createdResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  conflictError,
  internalError,
} from "@/lib/utils";
import { CreateVariantSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/products";

export async function POST(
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

    const result = CreateVariantSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${id}/variants`, formatZodErrors(result.error));
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return notFoundError(`${PATH}/${id}`, "Producto no encontrado");
    }

    const { name, weight_grams, price, compare_at_price, sku, stock, is_active } =
      result.data;

    // Check if SKU already exists
    const existingSku = await prisma.productVariant.findUnique({
      where: { sku },
    });

    if (existingSku) {
      return conflictError(`${PATH}/${id}/variants`, "El SKU ya existe");
    }

    const variant = await prisma.productVariant.create({
      data: {
        product_id: id,
        name,
        weight_grams,
        price,
        compare_at_price: compare_at_price || null,
        sku,
        stock,
        is_active: is_active ?? true,
      },
    });

    return createdResponse({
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
    console.error("Admin create variant error:", error);
    return internalError(PATH);
  }
}
