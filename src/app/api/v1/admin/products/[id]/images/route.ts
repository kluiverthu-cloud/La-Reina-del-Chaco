import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  createdResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  internalError,
  errorResponse,
  ErrorCodes,
} from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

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

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!product) {
      return notFoundError(`${PATH}/${id}`, "Producto no encontrado");
    }

    // Check image limit
    if (product.images.length >= 8) {
      return validationError(`${PATH}/${id}/images`, {
        file: ["Máximo 8 imágenes por producto"],
      });
    }

    // Get form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const altText = formData.get("alt_text") as string | null;
    const isMain = formData.get("is_main") === "true";

    if (!file) {
      return validationError(`${PATH}/${id}/images`, {
        file: ["El archivo es requerido"],
      });
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return validationError(`${PATH}/${id}/images`, {
        file: ["Formato no permitido. Use JPG, PNG o WEBP"],
      });
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return validationError(`${PATH}/${id}/images`, {
        file: ["El archivo excede el tamaño máximo de 5MB"],
      });
    }

    // Upload to Supabase Storage
    const supabase = await createSupabaseAdminClient();
    const fileExt = file.name.split(".").pop() || "jpg";
    const fileName = `${product.slug}-${uuidv4()}.${fileExt}`;

    // Convert file to Buffer for better compatibility with Node.js/Supabase
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error details:", uploadError);
      return errorResponse(
        ErrorCodes.SYS_EXTERNAL_SERVICE_ERROR,
        `Error al subir imagen: ${uploadError.message}`,
        `${PATH}/${id}/images`,
        500
      );
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    // If this is the main image, unset other main images
    if (isMain) {
      await prisma.productImage.updateMany({
        where: { product_id: id },
        data: { is_main: false },
      });
    }

    // Get next position
    const maxPosition = await prisma.productImage.aggregate({
      where: { product_id: id },
      _max: { position: true },
    });

    const nextPosition = (maxPosition._max.position || 0) + 1;

    // Create image record
    const image = await prisma.productImage.create({
      data: {
        product_id: id,
        url: urlData.publicUrl,
        alt_text: altText || product.name,
        position: nextPosition,
        is_main: isMain || product.images.length === 0,
      },
    });

    return createdResponse({
      id: image.id,
      url: image.url,
      alt_text: image.alt_text,
      position: image.position,
      is_main: image.is_main,
    });
  } catch (error: any) {
    console.error("Admin upload image error - FULL DETAILS:", {
      message: error.message,
      stack: error.stack,
      error
    });
    return errorResponse(
      ErrorCodes.SYS_INTERNAL_ERROR,
      `Error en el servidor: ${error.message || "Error desconocido"}`,
      PATH,
      500
    );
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
    const searchParams = request.nextUrl.searchParams;
    const imageId = searchParams.get("image_id");

    if (!imageId) {
      return validationError(`${PATH}/${id}/images`, {
        image_id: ["El ID de imagen es requerido"],
      });
    }

    // Check if image exists and belongs to product
    const image = await prisma.productImage.findFirst({
      where: {
        id: imageId,
        product_id: id,
      },
    });

    if (!image) {
      return notFoundError(`${PATH}/${id}/images`, "Imagen no encontrada");
    }

    // Delete from storage
    const supabase = await createSupabaseAdminClient();

    // Extract everything after 'product-images/' in the URL
    const bucketName = "product-images";
    const urlParts = image.url.split(`${bucketName}/`);
    const filePath = urlParts.length > 1 ? urlParts[1] : image.url.split("/").pop() || "";

    if (filePath) {
      await supabase.storage.from(bucketName).remove([filePath]);
    }

    // Delete from database
    await prisma.productImage.delete({
      where: { id: imageId },
    });

    // If deleted image was main, set first remaining image as main
    if (image.is_main) {
      const firstImage = await prisma.productImage.findFirst({
        where: { product_id: id },
        orderBy: { position: "asc" },
      });

      if (firstImage) {
        await prisma.productImage.update({
          where: { id: firstImage.id },
          data: { is_main: true },
        });
      }
    }

    return successResponse({ message: "Imagen eliminada exitosamente" });
  } catch (error) {
    console.error("Admin delete image error:", error);
    return internalError(PATH);
  }
}
