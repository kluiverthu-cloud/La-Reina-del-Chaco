import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  validationError,
  conflictError,
  internalError,
} from "@/lib/utils";
import { RegisterSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/auth/register";

export async function POST(request: NextRequest) {
  let body;

  try {
    body = await request.json();
  } catch {
    return validationError(PATH, { json: ["El cuerpo de la solicitud no es un JSON válido"] });
  }

  try {
    // Validate input
    const result = RegisterSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { email, password, first_name, last_name, phone } = result.data;

    // Create user in Supabase Auth
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      if (authError.message.includes("already registered")) {
        return conflictError(PATH, "El email ya está registrado");
      }
      console.error("Auth error:", authError);
      return internalError(PATH);
    }

    if (!authData.user) {
      return internalError(PATH);
    }

    // Create user and profile in database
    const user = await prisma.user.create({
      data: {
        id: authData.user.id,
        email,
        role: "CUSTOMER",
        profile: {
          create: {
            first_name,
            last_name,
            phone: phone || null,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Get session tokens
    const session = authData.session;

    return successResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          profile: user.profile
            ? {
                id: user.profile.id,
                user_id: user.profile.user_id,
                first_name: user.profile.first_name,
                last_name: user.profile.last_name,
                phone: user.profile.phone,
                default_address: null,
                created_at: user.profile.created_at.toISOString(),
                updated_at: user.profile.updated_at.toISOString(),
              }
            : null,
          created_at: user.created_at.toISOString(),
          updated_at: user.updated_at.toISOString(),
        },
        access_token: session?.access_token || "",
        refresh_token: session?.refresh_token || "",
        expires_at: session?.expires_at || 0,
      },
      201
    );
  } catch (error) {
    console.error("Register error:", error);
    return internalError(PATH);
  }
}
