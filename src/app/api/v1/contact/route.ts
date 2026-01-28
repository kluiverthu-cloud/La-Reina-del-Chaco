import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createdResponse, validationError, internalError } from "@/lib/utils";
import { z } from "zod";
import { formatZodErrors } from "@/lib/validations";

const PATH = "/api/v1/contact";

const ContactSchema = z.object({
  name: z.string().min(2, "Nombre muy corto").max(100),
  email: z.string().email("Correo electrónico inválido"),
  phone: z.string().max(20).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(10, "Mensaje muy corto").max(2000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = ContactSchema.safeParse(body);

    if (!validation.success) {
      return validationError(PATH, formatZodErrors(validation.error));
    }

    const data = validation.data;

    const message = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
      },
    });

    return createdResponse({
      id: message.id,
      sent: true,
      message: "Mensaje enviado correctamente"
    });
  } catch (error) {
    console.error("Error creating contact message:", error);
    return internalError(PATH);
  }
}
