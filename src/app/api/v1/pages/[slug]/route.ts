import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, notFoundError, internalError } from "@/lib/utils";

const PATH = "/api/v1/pages";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const page = await prisma.pageContent.findUnique({
      where: { slug, is_active: true },
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        content: true,
        image_url: true,
        updated_at: true,
      },
    });

    if (!page) {
      return notFoundError(`${PATH}/${slug}`, "Página no encontrada");
    }

    return successResponse(page);
  } catch (error) {
    console.error("Error fetching page:", error);
    return internalError(PATH);
  }
}
