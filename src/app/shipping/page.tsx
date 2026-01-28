import React from "react";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Truck, Clock, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

async function getShippingRates() {
  const rates = await prisma.shippingRate.findMany({
    where: { is_active: true },
    orderBy: { city: "asc" },
  });
  return rates;
}

export default async function ShippingPage() {
  const rates = await getShippingRates();

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 bg-[#1A1A1A] text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Tarifas de Envío
          </h1>
          <p className="text-stone-400 max-w-xl mx-auto">
            Conoce nuestras tarifas y tiempos de entrega para cada ciudad.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white p-6 rounded-lg border border-stone-200 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="text-primary" size={24} />
              </div>
              <h3 className="font-medium text-stone-900 mb-2">Envío Seguro</h3>
              <p className="text-sm text-stone-500">
                Empacamos con cuidado para que tu miel llegue en perfectas condiciones.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-stone-200 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-primary" size={24} />
              </div>
              <h3 className="font-medium text-stone-900 mb-2">Entregas Rápidas</h3>
              <p className="text-sm text-stone-500">
                Procesamos tu pedido en 24 horas hábiles después del pago.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-stone-200 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="text-primary" size={24} />
              </div>
              <h3 className="font-medium text-stone-900 mb-2">Cobertura Nacional</h3>
              <p className="text-sm text-stone-500">
                Enviamos a las principales ciudades de Bolivia.
              </p>
            </div>
          </div>

          {/* Rates Table */}
          <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200">
              <h2 className="font-serif text-2xl text-stone-900">
                Tarifas por Ciudad
              </h2>
            </div>

            {rates.length === 0 ? (
              <div className="p-12 text-center text-stone-500">
                Las tarifas de envío estarán disponibles próximamente.
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-stone-50">
                  <tr>
                    <th className="text-left py-4 px-6 text-sm font-medium text-stone-500">
                      Ciudad
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-stone-500">
                      Costo
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-stone-500">
                      Tiempo Estimado
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-stone-500">
                      Notas
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rates.map((rate) => (
                    <tr key={rate.id} className="border-t border-stone-100">
                      <td className="py-4 px-6 font-medium text-stone-900">
                        {rate.city}
                      </td>
                      <td className="py-4 px-6 text-primary font-medium">
                        {formatPrice(rate.cost)}
                      </td>
                      <td className="py-4 px-6 text-stone-600">
                        {rate.estimated_days}
                      </td>
                      <td className="py-4 px-6 text-stone-500 text-sm">
                        {rate.notes || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Note */}
          <p className="mt-8 text-sm text-stone-500 text-center">
            * Los tiempos de entrega son estimados y pueden variar según la disponibilidad del servicio de transporte.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
