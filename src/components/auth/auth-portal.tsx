"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Crown, Sparkles } from "lucide-react";

export function WelcomePortal() {
    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#F4F4F2]">
            {/* Background Texture */}
            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cpath fill='%23C4A53E' fill-opacity='0.4' d='M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100'/%3E%3C/svg%3E")`,
                backgroundSize: '80px 140px'
            }} />

            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/60 z-0" />

            {/* Content Container */}
            <div className="relative z-10 w-full max-w-4xl px-6 text-center">
                <div className="mb-12 animate-fade-in-down">
                    <div className="flex justify-center mb-8">
                        <div className="relative">
                            <div className="absolute -inset-4 bg-primary/10 rounded-full blur-xl animate-pulse" />
                            <div className="relative p-6 rounded-full border-4 border-primary bg-white shadow-2xl">
                                <Crown className="w-20 h-20 text-primary" />
                            </div>
                        </div>
                    </div>

                    <h1 className="text-stone-900 font-serif text-6xl md:text-8xl lg:text-9xl mb-4 leading-tight tracking-tighter uppercase font-black">
                        La Reina <br /> <span className="text-primary tracking-widest italic font-serif lowercase">del</span> Chaco
                    </h1>

                    <div className="inline-flex items-center gap-4 mb-10 px-6 py-2 rounded-full border-2 border-primary/30 bg-primary/5">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-primary tracking-[0.3em] uppercase text-xs font-bold whitespace-nowrap">
                            Miel multifloral del Chaco Boliviano
                        </span>
                        <Sparkles className="w-4 h-4 text-primary" />
                    </div>

                    <p className="text-stone-600 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed pb-8">
                        Tradición y pureza extraída directamente del corazón del Chaco.
                        Explora nuestra selección premium de miel 100% natural.
                    </p>
                </div>

                {/* Action Space */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-6 animate-fade-in-up">
                    <Button
                        asChild
                        size="lg"
                        className="min-w-[240px] h-16 text-lg bg-primary hover:bg-stone-900 text-white rounded-full border-none shadow-xl transition-all hover:scale-105 active:scale-95"
                    >
                        <Link href="/login">Acceder a la Tienda</Link>
                    </Button>

                    <Button
                        asChild
                        variant="ghost"
                        size="lg"
                        className="min-w-[240px] h-16 text-lg text-primary hover:text-stone-900 hover:bg-primary/10 transition-all font-bold"
                    >
                        <Link href="/products">Ver Catálogo Público</Link>
                    </Button>
                </div>
            </div>

        </div>
    );
}
