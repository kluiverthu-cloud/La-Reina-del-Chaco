import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  notFoundError,
  unauthorizedError,
  forbiddenError,
  internalError,
  isValidUUID,
} from "@/lib/utils";

const PATH = "/api/v1/admin/messages";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    if (!isValidUUID(id)) {
      return notFoundError(`${PATH}/${id}`, "Mensaje no encontrado");
    }

    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return notFoundError(`${PATH}/${id}`, "Mensaje no encontrado");
    }

    // Mark as read
    if (!message.is_read) {
      await prisma.contactMessage.update({
        where: { id },
        data: { is_read: true },
      });
    }

    return successResponse({ ...message, is_read: true });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error fetching message:", error);
    return internalError(PATH);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    if (!isValidUUID(id)) {
      return notFoundError(`${PATH}/${id}`, "Mensaje no encontrado");
    }

    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return notFoundError(`${PATH}/${id}`, "Mensaje no encontrado");
    }

    await prisma.contactMessage.delete({
      where: { id },
    });

    return successResponse({ deleted: true });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error deleting message:", error);
    return internalError(PATH);
  }
}
