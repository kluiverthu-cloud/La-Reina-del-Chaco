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
import { CreatePaymentConfigSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/payment-config";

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
    const configs = await prisma.paymentConfig.findMany({
      orderBy: { method: "asc" },
    });

    return successResponse({
      items: configs.map((config) => ({
        id: config.id,
        method: config.method,
        is_active: config.is_active,
        qr_image_url: config.qr_image_url,
        bank_name: config.bank_name,
        account_holder: config.account_holder,
        account_number: config.account_number,
        account_type: config.account_type,
        instructions: config.instructions,
      })),
    });
  } catch (error) {
    console.error("Admin get payment configs error:", error);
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

    const result = CreatePaymentConfigSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const {
      method,
      is_active,
      qr_image_url,
      bank_name,
      account_holder,
      account_number,
      account_type,
      instructions,
    } = result.data;

    // Check if method already exists
    const existing = await prisma.paymentConfig.findUnique({
      where: { method },
    });

    if (existing) {
      return conflictError(PATH, "Ya existe una configuración para este método de pago");
    }

    const config = await prisma.paymentConfig.create({
      data: {
        method,
        is_active: is_active ?? true,
        qr_image_url: qr_image_url || null,
        bank_name: bank_name || null,
        account_holder: account_holder || null,
        account_number: account_number || null,
        account_type: account_type || null,
        instructions: instructions || null,
      },
    });

    return createdResponse({
      id: config.id,
      method: config.method,
      is_active: config.is_active,
      qr_image_url: config.qr_image_url,
      bank_name: config.bank_name,
      account_holder: config.account_holder,
      account_number: config.account_number,
      account_type: config.account_type,
      instructions: config.instructions,
    });
  } catch (error) {
    console.error("Admin create payment config error:", error);
    return internalError(PATH);
  }
}
