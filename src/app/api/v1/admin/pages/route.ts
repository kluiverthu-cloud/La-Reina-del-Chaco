import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  createdResponse,
  validationError,
  conflictError,
  unauthorizedError,
  forbiddenError,
  internalError,
} from "@/lib/utils";
import { z } from "zod";
import { formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/admin/pages";

const CreatePageSchema = z.object({
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/, "Solo letras minúsculas, números y guiones"),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).optional(),
  content: z.string().min(1),
  image_url: z.string().url().optional().nullable(),
  is_active: z.boolean().optional().default(true),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const pages = await prisma.pageContent.findMany({
      orderBy: { slug: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        is_active: true,
        updated_at: true,
      },
    });

    return successResponse({ items: pages });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error fetching pages:", error);
    return internalError(PATH);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const validation = CreatePageSchema.safeParse(body);

    if (!validation.success) {
      return validationError(PATH, formatZodErrors(validation.error));
    }

    const data = validation.data;

    // Check if slug exists
    const existing = await prisma.pageContent.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      return conflictError(PATH, "Ya existe una página con este slug");
    }

    const page = await prisma.pageContent.create({
      data: {
        slug: data.slug,
        title: data.title,
        subtitle: data.subtitle,
        content: data.content,
        image_url: data.image_url,
        is_active: data.is_active,
      },
    });

    return createdResponse(page);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error creating page:", error);
    return internalError(PATH);
  }
}
