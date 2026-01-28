import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse, internalError } from "@/lib/utils";
import { z } from "zod";

const PATH = "/api/v1/newsletter";

const NewsletterSchema = z.object({
  email: z.string().email("Correo electrónico inválido"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = NewsletterSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(
        "VALIDATION_ERROR",
        validation.error.issues[0].message,
        PATH,
        400
      );
    }

    const { email } = validation.data;

    // Check if already subscribed
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
    });

    if (existing) {
      if (existing.is_active) {
        return errorResponse(
          "ALREADY_SUBSCRIBED",
          "Este correo ya está suscrito.",
          PATH,
          400
        );
      }
      // Reactivate subscription
      await prisma.newsletterSubscriber.update({
        where: { email },
        data: { is_active: true },
      });
    } else {
      // Create new subscription
      await prisma.newsletterSubscriber.create({
        data: { email },
      });
    }

    return successResponse({ subscribed: true }, 201);
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    return internalError(PATH);
  }
}
