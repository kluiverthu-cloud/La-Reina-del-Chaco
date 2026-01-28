import { prisma } from "@/lib/prisma";
import { successResponse, internalError } from "@/lib/utils";

const PATH = "/api/v1/payments/info";

export async function GET() {
  try {
    const paymentConfigs = await prisma.paymentConfig.findMany({
      where: { is_active: true },
    });

    const qrConfig = paymentConfigs.find((c) => c.method === "QR");
    const transferConfig = paymentConfigs.find((c) => c.method === "TRANSFER");

    return successResponse({
      qr: qrConfig
        ? {
            qr_image_url: qrConfig.qr_image_url,
            bank_name: qrConfig.bank_name,
            account_holder: qrConfig.account_holder,
            instructions: qrConfig.instructions,
          }
        : null,
      transfer: transferConfig
        ? {
            bank_name: transferConfig.bank_name,
            account_number: transferConfig.account_number,
            account_holder: transferConfig.account_holder,
            account_type: transferConfig.account_type,
            instructions: transferConfig.instructions,
          }
        : null,
    });
  } catch (error) {
    console.error("Get payment info error:", error);
    return internalError(PATH);
  }
}
