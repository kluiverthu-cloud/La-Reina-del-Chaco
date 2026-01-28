import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  successResponse,
  validationError,
  unauthorizedError,
  internalError,
} from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

const PATH = "/api/v1/orders/payment-proof";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return validationError(PATH, {
        file: ["El archivo es requerido"],
      });
    }

    // Validate file type - JPG, PNG, WEBP only
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return validationError(PATH, {
        file: ["Formato no permitido. Use JPG, PNG o WEBP"],
      });
    }

    // Validate file size - 5MB max
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return validationError(PATH, {
        file: ["El archivo excede el tamano maximo de 5MB"],
      });
    }

    const supabase = await createSupabaseAdminClient();

    // Upload to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `proof-${uuidv4()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(fileName, file, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return internalError(PATH);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(uploadData.path);

    return successResponse({
      url: urlData.publicUrl,
    });
  } catch (error) {
    console.error("Upload payment proof error:", error);
    return internalError(PATH);
  }
}
