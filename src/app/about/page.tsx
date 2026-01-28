import React from "react";
import Image from "next/image";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Crown, Sparkles, Sprout } from "lucide-react";

export const dynamic = "force-dynamic";

async function getPageContent() {
  const page = await prisma.pageContent.findUnique({
    where: { slug: "about", is_active: true },
  });
  return page;
}

export default async function AboutPage() {
  const page = await getPageContent();

  if (!page) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F4F4F2]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={page.image_url || "/images/hero-bg.png"}
            alt={page.title}
            fill
            className="object-cover scale-105"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/80 via-stone-900/40 to-[#F4F4F2]" />
        </div>

        <div className="relative text-center text-white z-10 px-4 max-w-4xl">
          <div className="flex justify-center mb-6">
            <div className="p-3 rounded-full border border-primary/50 bg-primary/20 backdrop-blur-sm">
              <Crown className="w-8 h-8 text-primary shadow-sm" />
            </div>
          </div>
          <h1 className="font-serif text-5xl md:text-8xl font-black mb-6 tracking-tighter uppercase drop-shadow-2xl">
            {page.title}
          </h1>
          {page.subtitle && (
            <div className="relative inline-block">
              <div className="absolute -left-12 top-1/2 w-8 h-[1px] bg-primary hidden md:block" />
              <p className="text-xl md:text-2xl text-stone-200 font-light tracking-wide italic leading-relaxed">
                {page.subtitle}
              </p>
              <div className="absolute -right-12 top-1/2 w-8 h-[1px] bg-primary hidden md:block" />
            </div>
          )}
        </div>
      </section>

      {/* Narrative Content */}
      <section className="py-20 md:py-32 relative -mt-20 z-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto relative group">
            {/* Decorative Corner Icons */}
            <div className="absolute -top-6 -left-6 p-4 bg-white rounded-2xl shadow-xl border-2 border-primary/20 z-30 transform -rotate-12 group-hover:rotate-0 transition-transform duration-500 hidden md:block">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div className="absolute -bottom-6 -right-6 p-4 bg-white rounded-2xl shadow-xl border-2 border-primary/20 z-30 transform rotate-12 group-hover:rotate-0 transition-transform duration-500 hidden md:block">
              <Sprout className="w-6 h-6 text-primary" />
            </div>

            {/* The Paper/Page Container */}
            <div className="bg-white honeycomb-border p-8 md:p-20 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] relative overflow-hidden">
              {/* Subtle Texture Overlay */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cpath fill='%23C4A53E' d='M50 0 L100 25 L100 75 L50 100 L0 75 L0 25 Z'/%3E%3C/svg%3E")`,
                backgroundSize: '150px'
              }} />

              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-12 opacity-50">
                  <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent to-primary/30" />
                  <span className="text-[10px] uppercase tracking-[0.5em] font-bold text-stone-400">Desde el Corazón del Chaco</span>
                  <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent to-primary/30" />
                </div>

                <div
                  className="prose prose-xl prose-stone max-w-none 
                    prose-headings:font-serif prose-headings:text-stone-900 prose-headings:font-bold
                    prose-p:text-stone-600 prose-p:leading-relaxed prose-p:mb-8
                    prose-strong:text-primary prose-strong:font-bold
                    prose-img:rounded-3xl prose-img:shadow-2xl
                    first-letter:text-7xl first-letter:font-serif first-letter:font-bold first-letter:text-primary first-letter:mr-3 first-letter:float-left first-letter:leading-[1]"
                  dangerouslySetInnerHTML={{ __html: page.content }}
                />

                <div className="mt-16 pt-12 border-t border-stone-100 flex flex-col items-center gap-4">
                  <Crown className="w-6 h-6 text-primary/40" />
                  <p className="font-serif italic text-stone-400 text-center">
                    "Guardando la pureza, honrando la naturaleza."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
