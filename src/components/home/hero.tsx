"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Crown } from "lucide-react";

export function Hero() {
    return (
        <section className="relative h-screen w-full overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 w-full h-full">
                <Image
                    src="/images/hero-bg.png"
                    alt="La Reina del Chaco Honey"
                    fill
                    className="object-cover scale-110 animate-subtle-zoom"
                    priority
                />
                {/* Overlay with radial gradient for focus */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
            </div>

            {/* Content */}
            <div className="relative h-full container mx-auto px-4 flex flex-col justify-center items-center text-center text-white z-10">
                <div className="mb-8 p-4 bg-primary/10 backdrop-blur-md rounded-full border border-primary/20 animate-in fade-in slide-in-from-top-4 duration-1000">
                    <Crown className="h-10 w-10 text-primary" />
                </div>

                <span className="uppercase tracking-[0.4em] text-[10px] md:text-sm mb-6 text-primary font-black animate-in fade-in duration-1000 delay-300">
                    Premium Natural Selection • Chaco Boliviano
                </span>

                <h1 className="font-serif text-6xl md:text-8xl lg:text-9xl font-bold mb-8 leading-tight drop-shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500 uppercase tracking-tighter">
                    La Reina <br /> <span className="italic text-primary lowercase font-light font-sans tracking-normal">del</span> Chaco
                </h1>

                <p className="max-w-xl text-lg md:text-2xl text-stone-300 mb-12 font-light leading-relaxed drop-shadow-md animate-in fade-in duration-1000 delay-700 italic">
                    "La esencia más pura del monte boliviano, <br className="hidden md:block" /> seleccionada para los paladares más exigentes."
                </p>

                <div className="flex flex-col sm:flex-row gap-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-1000">
                    <Button asChild size="lg" className="min-w-[220px] h-16 rounded-full text-sm font-bold uppercase tracking-widest border-2 border-primary bg-primary hover:bg-stone-900 hover:border-stone-900 shadow-xl transition-all hover:scale-105 active:scale-95">
                        <Link href="/products">
                            Explorar Tienda
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="min-w-[220px] h-16 rounded-full text-sm font-bold uppercase tracking-widest border-2 border-white/20 bg-white/5 backdrop-blur-sm hover:bg-white hover:text-black transition-all hover:scale-105 active:scale-95">
                        <Link href="/about">
                            Nuestra Historia
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
                <div className="w-[1px] h-16 bg-gradient-to-b from-transparent via-white to-transparent opacity-50"></div>
            </div>
        </section>
    );
}
