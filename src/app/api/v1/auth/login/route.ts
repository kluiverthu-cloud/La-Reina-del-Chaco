import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  validationError,
  errorResponse,
  internalError,
  ErrorCodes,
} from "@/lib/utils";
import { LoginSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/auth/login";

export async function POST(request: NextRequest) {
  let body;

  try {
    body = await request.json();
  } catch {
    return validationError(PATH, { json: ["El cuerpo de la solicitud no es un JSON válido"] });
  }

  try {
    // Validate input
    const result = LoginSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { email, password } = result.data;

    // Sign in with Supabase Auth
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError) {
      return errorResponse(
        ErrorCodes.AUTH_INVALID_CREDENTIALS,
        "Email o contraseña incorrectos",
        PATH,
        401
      );
    }

    if (!authData.user || !authData.session) {
      return internalError(PATH);
    }

    // Get user from database with profile and default address
    const user = await prisma.user.findUnique({
      where: { id: authData.user.id },
      include: {
        profile: true,
        addresses: {
          where: { is_default: true },
          take: 1,
        },
      },
    });

    if (!user) {
      // User exists in Supabase but not in our database - create them
      const newUser = await prisma.user.create({
        data: {
          id: authData.user.id,
          email: authData.user.email!,
          role: "CUSTOMER",
        },
        include: {
          profile: true,
        },
      });

      return successResponse({
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
          profile: null,
          created_at: newUser.created_at.toISOString(),
          updated_at: newUser.updated_at.toISOString(),
        },
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_at: authData.session.expires_at,
      });
    }

    const defaultAddress = user.addresses[0] || null;

    return successResponse({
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
              default_address: defaultAddress
                ? {
                    id: defaultAddress.id,
                    user_id: defaultAddress.user_id,
                    recipient_name: defaultAddress.recipient_name,
                    phone: defaultAddress.phone,
                    city: defaultAddress.city,
                    address: defaultAddress.address,
                    reference: defaultAddress.reference,
                    gps_latitude: defaultAddress.gps_latitude,
                    gps_longitude: defaultAddress.gps_longitude,
                    is_default: defaultAddress.is_default,
                    created_at: defaultAddress.created_at.toISOString(),
                    updated_at: defaultAddress.updated_at.toISOString(),
                  }
                : null,
              created_at: user.profile.created_at.toISOString(),
              updated_at: user.profile.updated_at.toISOString(),
            }
          : null,
        created_at: user.created_at.toISOString(),
        updated_at: user.updated_at.toISOString(),
      },
      access_token: authData.session.access_token,
      refresh_token: authData.session.refresh_token,
      expires_at: authData.session.expires_at,
    });
  } catch (error) {
    console.error("Login error:", error);
    return internalError(PATH);
  }
}
