import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  unauthorizedError,
  forbiddenError,
  internalError,
  parsePaginationParams,
  calculatePagination,
  calculateOffset,
} from "@/lib/utils";

const PATH = "/api/v1/admin/messages";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const { page, limit } = parsePaginationParams(searchParams);
    const unreadOnly = searchParams.get("unread") === "true";

    const where = unreadOnly ? { is_read: false } : {};

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { created_at: "desc" },
        skip: calculateOffset(page, limit),
        take: limit,
      }),
      prisma.contactMessage.count({ where }),
    ]);

    const unreadCount = await prisma.contactMessage.count({
      where: { is_read: false },
    });

    return successResponse({
      items: messages,
      unread_count: unreadCount,
      pagination: calculatePagination(total, page, limit),
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return unauthorizedError(PATH);
      if (error.message === "FORBIDDEN") return forbiddenError(PATH);
    }
    console.error("Error fetching messages:", error);
    return internalError(PATH);
  }
}
