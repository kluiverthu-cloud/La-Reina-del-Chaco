import React from "react";
import Image from "next/image";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function getPageContent() {
  const page = await prisma.pageContent.findUnique({
    where: { slug: "beekeepers", is_active: true },
  });
  return page;
}

export default async function BeekeepersPage() {
  const page = await getPageContent();

  if (!page) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center">
        <div className="absolute inset-0">
          <Image
            src={page.image_url || "/images/hero-bg.png"}
            alt={page.title}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative text-center text-white z-10 px-4">
          <h1 className="font-serif text-4xl md:text-6xl font-bold mb-4">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-lg md:text-xl text-stone-200 max-w-2xl mx-auto">
              {page.subtitle}
            </p>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <div
            className="prose prose-lg prose-stone max-w-none"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </div>
      </section>

      <Footer />
    </main>
  );
}
