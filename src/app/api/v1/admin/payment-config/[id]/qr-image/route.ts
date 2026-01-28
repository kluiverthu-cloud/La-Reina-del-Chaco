import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  internalError,
} from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

const PATH = "/api/v1/admin/payment-config";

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

    const config = await prisma.paymentConfig.findUnique({
      where: { id },
    });

    if (!config) {
      return notFoundError(`${PATH}/${id}/qr-image`, "Configuración no encontrada");
    }

    if (config.method !== "QR") {
      return validationError(`${PATH}/${id}/qr-image`, {
        method: ["Solo se puede subir imagen QR para el método QR"],
      });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return validationError(`${PATH}/${id}/qr-image`, {
        file: ["El archivo es requerido"],
      });
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return validationError(`${PATH}/${id}/qr-image`, {
        file: ["Formato no permitido. Use JPG, PNG o WEBP"],
      });
    }

    // Validate file size (2MB max for QR)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      return validationError(`${PATH}/${id}/qr-image`, {
        file: ["El archivo excede el tamaño máximo de 2MB"],
      });
    }

    const supabase = await createSupabaseAdminClient();

    // Delete old image if exists
    if (config.qr_image_url) {
      const urlParts = config.qr_image_url.split("/");
      const oldFilePath = urlParts.slice(-2).join("/");
      await supabase.storage.from("payment-qr").remove([oldFilePath]);
    }

    // Upload new image
    const fileExt = file.name.split(".").pop();
    const fileName = `qr-${uuidv4()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("payment-qr")
      .upload(fileName, file, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return internalError(`${PATH}/${id}/qr-image`);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("payment-qr")
      .getPublicUrl(uploadData.path);

    // Update config
    const updatedConfig = await prisma.paymentConfig.update({
      where: { id },
      data: {
        qr_image_url: urlData.publicUrl,
      },
    });

    return successResponse({
      id: updatedConfig.id,
      method: updatedConfig.method,
      is_active: updatedConfig.is_active,
      qr_image_url: updatedConfig.qr_image_url,
      bank_name: updatedConfig.bank_name,
      account_holder: updatedConfig.account_holder,
      account_number: updatedConfig.account_number,
      account_type: updatedConfig.account_type,
      instructions: updatedConfig.instructions,
    });
  } catch (error) {
    console.error("Upload QR image error:", error);
    return internalError(PATH);
  }
}
