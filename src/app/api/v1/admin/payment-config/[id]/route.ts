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
} from "@/lib/utils";
import { UpdatePaymentConfigSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/payment-config";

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

    const config = await prisma.paymentConfig.findUnique({
      where: { id },
    });

    if (!config) {
      return notFoundError(`${PATH}/${id}`, "Configuración no encontrada");
    }

    return successResponse({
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
    console.error("Admin get payment config error:", error);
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

    const result = UpdatePaymentConfigSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${id}`, formatZodErrors(result.error));
    }

    const existing = await prisma.paymentConfig.findUnique({
      where: { id },
    });

    if (!existing) {
      return notFoundError(`${PATH}/${id}`, "Configuración no encontrada");
    }

    const {
      is_active,
      qr_image_url,
      bank_name,
      account_holder,
      account_number,
      account_type,
      instructions,
    } = result.data;

    const config = await prisma.paymentConfig.update({
      where: { id },
      data: {
        ...(is_active !== undefined && { is_active }),
        ...(qr_image_url !== undefined && { qr_image_url }),
        ...(bank_name !== undefined && { bank_name }),
        ...(account_holder !== undefined && { account_holder }),
        ...(account_number !== undefined && { account_number }),
        ...(account_type !== undefined && { account_type }),
        ...(instructions !== undefined && { instructions }),
      },
    });

    return successResponse({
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
    console.error("Admin update payment config error:", error);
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

    const existing = await prisma.paymentConfig.findUnique({
      where: { id },
    });

    if (!existing) {
      return notFoundError(`${PATH}/${id}`, "Configuración no encontrada");
    }

    await prisma.paymentConfig.delete({
      where: { id },
    });

    return successResponse({ message: "Configuración eliminada exitosamente" });
  } catch (error) {
    console.error("Admin delete payment config error:", error);
    return internalError(PATH);
  }
}
