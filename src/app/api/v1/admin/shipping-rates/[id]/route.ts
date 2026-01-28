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
import { UpdateShippingRateSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/shipping-rates";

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

    const rate = await prisma.shippingRate.findUnique({
      where: { id },
    });

    if (!rate) {
      return notFoundError(`${PATH}/${id}`, "Tarifa no encontrada");
    }

    return successResponse({
      id: rate.id,
      city: rate.city,
      cost: rate.cost,
      estimated_days: rate.estimated_days,
      notes: rate.notes,
      is_active: rate.is_active,
    });
  } catch (error) {
    console.error("Admin get shipping rate error:", error);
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

    const result = UpdateShippingRateSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${id}`, formatZodErrors(result.error));
    }

    const existing = await prisma.shippingRate.findUnique({
      where: { id },
    });

    if (!existing) {
      return notFoundError(`${PATH}/${id}`, "Tarifa no encontrada");
    }

    const { city, cost, estimated_days, notes, is_active } = result.data;

    // If city changed, check uniqueness
    if (city && city !== existing.city) {
      const duplicate = await prisma.shippingRate.findUnique({
        where: { city },
      });

      if (duplicate) {
        return conflictError(`${PATH}/${id}`, "Ya existe una tarifa para esta ciudad");
      }
    }

    const rate = await prisma.shippingRate.update({
      where: { id },
      data: {
        ...(city !== undefined && { city }),
        ...(cost !== undefined && { cost }),
        ...(estimated_days !== undefined && { estimated_days }),
        ...(notes !== undefined && { notes }),
        ...(is_active !== undefined && { is_active }),
      },
    });

    return successResponse({
      id: rate.id,
      city: rate.city,
      cost: rate.cost,
      estimated_days: rate.estimated_days,
      notes: rate.notes,
      is_active: rate.is_active,
    });
  } catch (error) {
    console.error("Admin update shipping rate error:", error);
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

    const existing = await prisma.shippingRate.findUnique({
      where: { id },
    });

    if (!existing) {
      return notFoundError(`${PATH}/${id}`, "Tarifa no encontrada");
    }

    await prisma.shippingRate.delete({
      where: { id },
    });

    return successResponse({ message: "Tarifa eliminada exitosamente" });
  } catch (error) {
    console.error("Admin delete shipping rate error:", error);
    return internalError(PATH);
  }
}
