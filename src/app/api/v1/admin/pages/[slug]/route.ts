import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  validationError,
  notFoundError,
  unauthorizedError,
  forbiddenError,
  internalError,
} from "@/lib/utils";
import { z } from "zod";
import { formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/pages";

const UpdatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  subtitle: z.string().max(300).optional().nullable(),
  content: z.string().min(1).optional(),
  image_url: z.string().url().optional().nullable(),
  is_active: z.boolean().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdmin();
    const { slug } = await params;

    const page = await prisma.pageContent.findUnique({
      where: { slug },
    });

    if (!page) {
      return notFoundError(`${PATH}/${slug}`, "Página no encontrada");
    }

    return successResponse(page);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error fetching page:", error);
    return internalError(PATH);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdmin();
    const { slug } = await params;

    const page = await prisma.pageContent.findUnique({
      where: { slug },
    });

    if (!page) {
      return notFoundError(`${PATH}/${slug}`, "Página no encontrada");
    }

    const body = await request.json();
    const validation = UpdatePageSchema.safeParse(body);

    if (!validation.success) {
      return validationError(`${PATH}/${slug}`, formatZodErrors(validation.error));
    }

    const data = validation.data;

    const updatedPage = await prisma.pageContent.update({
      where: { slug },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.image_url !== undefined && { image_url: data.image_url }),
        ...(data.is_active !== undefined && { is_active: data.is_active }),
      },
    });

    return successResponse(updatedPage);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error updating page:", error);
    return internalError(PATH);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdmin();
    const { slug } = await params;

    const page = await prisma.pageContent.findUnique({
      where: { slug },
    });

    if (!page) {
      return notFoundError(`${PATH}/${slug}`, "Página no encontrada");
    }

    await prisma.pageContent.delete({
      where: { slug },
    });

    return successResponse({ deleted: true });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error deleting page:", error);
    return internalError(PATH);
  }
}
