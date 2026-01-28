import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  unauthorizedError,
  internalError,
  validationError,
} from "@/lib/utils";
import { UpdateProfileSchema, formatZodErrors } from "@/lib/validations";
import { NextRequest } from "next/server";

const PATH = "/api/v1/auth/me";

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    // Get full user data with profile and default address
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        profile: true,
        addresses: {
          where: { is_default: true },
          take: 1,
        },
      },
    });

    if (!user) {
      return unauthorizedError(PATH);
    }

    const defaultAddress = user.addresses[0] || null;

    return successResponse({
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
    });
  } catch (error) {
    console.error("Get me error:", error);
    return internalError(PATH);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const body = await request.json();

    // Validate input
    const result = UpdateProfileSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    const { first_name, last_name, phone } = result.data;

    // Update or create profile
    const profile = await prisma.profile.upsert({
      where: { user_id: authUser.id },
      update: {
        ...(first_name !== undefined && { first_name }),
        ...(last_name !== undefined && { last_name }),
        ...(phone !== undefined && { phone }),
      },
      create: {
        user_id: authUser.id,
        first_name: first_name || "",
        last_name: last_name || "",
        phone: phone || null,
      },
    });

    // Get user with updated profile and default address
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        profile: true,
        addresses: {
          where: { is_default: true },
          take: 1,
        },
      },
    });

    if (!user) {
      return unauthorizedError(PATH);
    }

    const defaultAddress = user.addresses[0] || null;

    return successResponse({
      id: user.id,
      email: user.email,
      role: user.role,
      profile: {
        id: profile.id,
        user_id: profile.user_id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone,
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
        created_at: profile.created_at.toISOString(),
        updated_at: profile.updated_at.toISOString(),
      },
      created_at: user.created_at.toISOString(),
      updated_at: user.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return internalError(PATH);
  }
}
