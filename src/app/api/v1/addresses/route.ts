import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  createdResponse,
  validationError,
  unauthorizedError,
  businessError,
  internalError,
  ErrorCodes,
} from "@/lib/utils";
import { CreateAddressSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/addresses";

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const addresses = await prisma.address.findMany({
      where: { user_id: authUser.id },
      orderBy: [{ is_default: "desc" }, { created_at: "desc" }],
    });

    return successResponse({
      items: addresses.map((addr) => ({
        id: addr.id,
        user_id: addr.user_id,
        recipient_name: addr.recipient_name,
        phone: addr.phone,
        city: addr.city,
        address: addr.address,
        reference: addr.reference,
        gps_latitude: addr.gps_latitude,
        gps_longitude: addr.gps_longitude,
        is_default: addr.is_default,
        created_at: addr.created_at.toISOString(),
        updated_at: addr.updated_at.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Get addresses error:", error);
    return internalError(PATH);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(PATH);
    }

    const body = await request.json();

    const result = CreateAddressSchema.safeParse(body);
    if (!result.success) {
      return validationError(PATH, formatZodErrors(result.error));
    }

    // Check address limit
    const addressCount = await prisma.address.count({
      where: { user_id: authUser.id },
    });

    if (addressCount >= 5) {
      return businessError(
        ErrorCodes.BIZ_MAX_ADDRESSES_REACHED,
        "Máximo 5 direcciones por usuario",
        PATH
      );
    }

    const {
      recipient_name,
      phone,
      city,
      address,
      reference,
      gps_latitude,
      gps_longitude,
      is_default,
    } = result.data;

    // If this is the first address or marked as default, update others
    if (is_default || addressCount === 0) {
      await prisma.address.updateMany({
        where: { user_id: authUser.id },
        data: { is_default: false },
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        user_id: authUser.id,
        recipient_name,
        phone,
        city,
        address,
        reference: reference || null,
        gps_latitude: gps_latitude || null,
        gps_longitude: gps_longitude || null,
        is_default: is_default || addressCount === 0,
      },
    });

    return createdResponse({
      id: newAddress.id,
      user_id: newAddress.user_id,
      recipient_name: newAddress.recipient_name,
      phone: newAddress.phone,
      city: newAddress.city,
      address: newAddress.address,
      reference: newAddress.reference,
      gps_latitude: newAddress.gps_latitude,
      gps_longitude: newAddress.gps_longitude,
      is_default: newAddress.is_default,
      created_at: newAddress.created_at.toISOString(),
      updated_at: newAddress.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Create address error:", error);
    return internalError(PATH);
  }
}
