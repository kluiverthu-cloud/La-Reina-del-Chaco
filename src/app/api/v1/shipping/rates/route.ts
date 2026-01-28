import { prisma } from "@/lib/prisma";
import { successResponse, internalError } from "@/lib/utils";

const PATH = "/api/v1/shipping/rates";

export async function GET() {
  try {
    const rates = await prisma.shippingRate.findMany({
      where: { is_active: true },
      orderBy: { city: "asc" },
    });

    return successResponse({
      items: rates.map((rate) => ({
        id: rate.id,
        city: rate.city,
        cost: rate.cost,
        estimated_days: rate.estimated_days,
        notes: rate.notes,
        is_active: rate.is_active,
      })),
    });
  } catch (error) {
    console.error("Get shipping rates error:", error);
    return internalError(PATH);
  }
}
