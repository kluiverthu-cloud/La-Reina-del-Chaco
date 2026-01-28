import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Hero } from "@/components/home/hero";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { productsApi } from "@/lib/api";
import { Newsletter } from "@/components/home/newsletter";
import { getAuthUser } from "@/lib/auth";
import { WelcomePortal } from "@/components/auth/auth-portal";

import { prisma } from "@/lib/prisma";
import { ProductListItemDTO, HoneyType } from "@/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getAuthUser();

  // Obtener productos destacados directamente de la base de datos
  const featuredProductsRaw = await prisma.product.findMany({
    where: {
      is_active: true,
      is_featured: true,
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
    take: 8,
  });

  // Transformar los datos para el componente
  const featuredProducts: ProductListItemDTO[] = featuredProductsRaw.map((product) => {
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

  if (!user) {
    return <WelcomePortal />;
  }

  return (
    <main className="min-h-screen bg-[#F4F4F2] text-foreground">
      <Navbar />

      <Hero />

      {/* Taste the Purity - Featured Section */}
      <section className="py-24 bg-[#F4F4F2]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <span className="text-primary font-bold tracking-[0.2em] uppercase text-sm">
              Nuestra Selección
            </span>
            <h2 className="font-serif text-4xl md:text-5xl mt-3 text-stone-900 uppercase tracking-tighter">
              Joyas Vitales del <span className="italic">Chaco</span>
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto mt-6 rounded-full" />
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {featuredProducts.slice(0, 6).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-stone-500 text-lg">Pronto agregaremos productos destacados.</p>
            </div>
          )}

          <div className="mt-16 text-center">
            <Link href="/products">
              <Button
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-white min-w-[240px] rounded-full h-14 font-bold uppercase tracking-widest text-xs transition-all shadow-md active:scale-95"
              >
                Explorar Colección Completa
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="py-24 bg-stone-900 text-white relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="inline-block p-4 bg-primary/20 rounded-2xl mb-6">
            <span className="text-primary tracking-widest uppercase font-black text-[10px]">Comunidad Real</span>
          </div>
          <h2 className="font-serif text-4xl md:text-6xl mb-6 font-bold uppercase tracking-tight">Únete a la <span className="text-primary italic">Colmena</span></h2>
          <p className="text-stone-400 max-w-xl mx-auto mb-12 text-lg font-light leading-relaxed">
            Suscríbete para recibir noticias de nuestras cosechas premium, ofertas de temporada y el alma del Chaco en tu buzón.
          </p>
          <div className="max-w-md mx-auto">
            <Newsletter />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
