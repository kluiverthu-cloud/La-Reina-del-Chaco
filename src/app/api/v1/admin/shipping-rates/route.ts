import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  createdResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  conflictError,
  internalError,
} from "@/lib/utils";
import { CreateShippingRateSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/shipping-rates";

export async function GET() {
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
    const rates = await prisma.shippingRate.findMany({
      orderBy: { city: "asc" },
    });

    return successResponse({
      items: rates.map((rate) => ({
        id: rate.id,
        city: rate.city,
        cost: rate.cost,
        estimated_days: rate.estimated_days,
        notes: rate.notes,
        is_active: rate.is_active,
      })),
    });
  } catch (error) {
    console.error("Admin get shipping rates error:", error);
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

    const result = CreateShippingRateSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { city, cost, estimated_days, notes, is_active } = result.data;

    // Check if city already exists
    const existing = await prisma.shippingRate.findUnique({
      where: { city },
    });

    if (existing) {
      return conflictError(PATH, "Ya existe una tarifa para esta ciudad");
    }

    const rate = await prisma.shippingRate.create({
      data: {
        city,
        cost,
        estimated_days,
        notes: notes || null,
        is_active: is_active ?? true,
      },
    });

    return createdResponse({
      id: rate.id,
      city: rate.city,
      cost: rate.cost,
      estimated_days: rate.estimated_days,
      notes: rate.notes,
      is_active: rate.is_active,
    });
  } catch (error) {
    console.error("Admin create shipping rate error:", error);
    return internalError(PATH);
  }
}
