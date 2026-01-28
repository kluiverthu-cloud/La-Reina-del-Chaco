import React from "react";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function getPageContent() {
  const page = await prisma.pageContent.findUnique({
    where: { slug: "privacy", is_active: true },
  });
  return page;
}

export default async function PrivacyPage() {
  const page = await getPageContent();

  if (!page) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 bg-stone-100">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-stone-900 mb-4">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-stone-500 max-w-xl mx-auto">{page.subtitle}</p>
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
