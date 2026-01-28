import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  validationError,
  unauthorizedError,
  notFoundError,
  forbiddenError,
  internalError,
} from "@/lib/utils";
import { UpdateAddressSchema, formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/addresses";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(`${PATH}/${id}`);
    }

    const address = await prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      return notFoundError(`${PATH}/${id}`, "Dirección no encontrada");
    }

    if (address.user_id !== authUser.id) {
      return forbiddenError(`${PATH}/${id}`);
    }

    return successResponse({
      id: address.id,
      user_id: address.user_id,
      recipient_name: address.recipient_name,
      phone: address.phone,
      city: address.city,
      address: address.address,
      reference: address.reference,
      gps_latitude: address.gps_latitude,
      gps_longitude: address.gps_longitude,
      is_default: address.is_default,
      created_at: address.created_at.toISOString(),
      updated_at: address.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Get address error:", error);
    return internalError(PATH);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(`${PATH}/${id}`);
    }

    const body = await request.json();

    const result = UpdateAddressSchema.safeParse(body);
    if (!result.success) {
      return validationError(`${PATH}/${id}`, formatZodErrors(result.error));
    }

    const existingAddress = await prisma.address.findUnique({
      where: { id },
    });

    if (!existingAddress) {
      return notFoundError(`${PATH}/${id}`, "Dirección no encontrada");
    }

    if (existingAddress.user_id !== authUser.id) {
      return forbiddenError(`${PATH}/${id}`);
    }

    const {
      recipient_name,
      phone,
      city,
      address: addressText,
      reference,
      gps_latitude,
      gps_longitude,
      is_default,
    } = result.data;

    // If setting as default, update others
    if (is_default) {
      await prisma.address.updateMany({
        where: { user_id: authUser.id, id: { not: id } },
        data: { is_default: false },
      });
    }

    const updatedAddress = await prisma.address.update({
      where: { id },
      data: {
        ...(recipient_name !== undefined && { recipient_name }),
        ...(phone !== undefined && { phone }),
        ...(city !== undefined && { city }),
        ...(addressText !== undefined && { address: addressText }),
        ...(reference !== undefined && { reference }),
        ...(gps_latitude !== undefined && { gps_latitude }),
        ...(gps_longitude !== undefined && { gps_longitude }),
        ...(is_default !== undefined && { is_default }),
      },
    });

    return successResponse({
      id: updatedAddress.id,
      user_id: updatedAddress.user_id,
      recipient_name: updatedAddress.recipient_name,
      phone: updatedAddress.phone,
      city: updatedAddress.city,
      address: updatedAddress.address,
      reference: updatedAddress.reference,
      gps_latitude: updatedAddress.gps_latitude,
      gps_longitude: updatedAddress.gps_longitude,
      is_default: updatedAddress.is_default,
      created_at: updatedAddress.created_at.toISOString(),
      updated_at: updatedAddress.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Update address error:", error);
    return internalError(PATH);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedError(`${PATH}/${id}`);
    }

    const existingAddress = await prisma.address.findUnique({
      where: { id },
    });

    if (!existingAddress) {
      return notFoundError(`${PATH}/${id}`, "Dirección no encontrada");
    }

    if (existingAddress.user_id !== authUser.id) {
      return forbiddenError(`${PATH}/${id}`);
    }

    await prisma.address.delete({
      where: { id },
    });

    // If deleted address was default, set another as default
    if (existingAddress.is_default) {
      const firstAddress = await prisma.address.findFirst({
        where: { user_id: authUser.id },
        orderBy: { created_at: "asc" },
      });

      if (firstAddress) {
        await prisma.address.update({
          where: { id: firstAddress.id },
          data: { is_default: true },
        });
      }
    }

    return successResponse({ message: "Dirección eliminada exitosamente" });
  } catch (error) {
    console.error("Delete address error:", error);
    return internalError(PATH);
  }
}
