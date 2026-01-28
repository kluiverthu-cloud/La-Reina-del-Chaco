import React from "react";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { ProductCard } from "@/components/products/product-card";
import { productsApi } from "@/lib/api";

import { prisma } from "@/lib/prisma";

import { ProductListItemDTO, HoneyType } from "@/types";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  // Obtener todos los productos directamente de la base de datos
  const productsRaw = await prisma.product.findMany({
    where: {
      is_active: true,
      deleted_at: null,
    },
    include: {
      variants: {
        where: { is_active: true },
        orderBy: { price: "asc" },
      },
      images: {
        take: 1,
      },
    },
    orderBy: { created_at: "desc" },
    take: 50,
  });

  // Transformar los datos para el componente
  const products: ProductListItemDTO[] = productsRaw.map((product) => {
    const prices = product.variants.map((v) => Number(v.price));
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const hasStock = product.variants.some((v) => v.stock > 0);
    const mainImage = product.images[0]?.url || null;

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      honey_type: product.honey_type as HoneyType,
      min_price: minPrice,
      max_price: maxPrice,
      main_image: mainImage,
      is_featured: product.is_featured,
      has_stock: hasStock,
    };
  });

  return (
    <main className="min-h-screen bg-[#F4F4F2]">
      <Navbar />

      {/* Hero Header - Professional Editorial Style */}
      <section className="relative pt-40 pb-20 overflow-hidden bg-stone-900 text-white">
        {/* Honeycomb Pattern Overlay */}
        <div className="absolute inset-0 opacity-15" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cpath fill='%23C4A53E' d='M28 66L0 50L0 16L28 0L56 16L56 50L28 66Z'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 70px'
        }} />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900 via-stone-900/60 to-transparent" />

        <div className="container mx-auto px-4 relative z-10 text-center animate-in fade-in slide-in-from-top-10 duration-1000">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-1 bg-primary rounded-full" />
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 tracking-tight uppercase">
            Nuestra <span className="text-primary italic">Colección</span>
          </h1>
          <p className="text-stone-400 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
            Explora la riqueza biológica del Chaco Boliviano a través de nuestras mieles seleccionadas.
            Tesoro natural recolectado de flores silvestres.
          </p>
        </div>
      </section>

      {/* Grid */}
      <div className="container mx-auto px-4 py-16">
        {products.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-6xl mb-4 block">🍯</span>
            <h2 className="font-serif text-2xl text-stone-600 mb-2">No hay productos disponibles</h2>
            <p className="text-stone-500">Pronto agregaremos nuevos productos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
