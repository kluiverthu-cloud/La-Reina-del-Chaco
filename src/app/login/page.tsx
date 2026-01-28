"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/v1/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || "Error al iniciar sesión");

            const userRole = data.data.user.role;


            if (userRole === "ADMIN") {
                window.location.href = "/admin";
            } else {
                window.location.href = "/";
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-black overflow-hidden font-sans">
            {/* Left side: Premium Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative">
                <Image
                    src="/images/hero-bg.png"
                    alt="Premium Honey"
                    fill
                    className="object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                <div className="relative z-10 flex flex-col justify-center px-16 text-white">
                    <span className="text-primary tracking-[0.3em] uppercase text-sm font-bold mb-4">
                        La Reina del Chaco
                    </span>
                    <h2 className="text-6xl font-serif font-bold mb-6 leading-tight">
                        Regresa a la <br /> <span className="text-primary italic">Colmena</span>
                    </h2>
                    <p className="max-w-md text-stone-300 font-light text-lg">
                        Accede para continuar tu experiencia con la miel más pura de Bolivia.
                    </p>
                </div>
            </div>

            {/* Right side: Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col bg-[#F4F4F2] px-6 py-12 md:px-20 md:py-24 justify-center relative">
                <Link href="/" className="absolute top-10 left-6 md:left-20 flex items-center text-stone-500 hover:text-primary transition-colors text-sm uppercase tracking-widest font-bold">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver
                </Link>

                <div className="max-w-md w-full mx-auto space-y-10">
                    <div className="text-center lg:text-left">
                        <div className="inline-block p-3 rounded-2xl bg-primary/10 mb-4 lg:hidden">
                            <Image src="/logo.png" alt="Logo" width={40} height={40} className="opacity-80" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-serif text-stone-900 font-bold mb-3 tracking-tight">Bienvenido</h1>
                        <p className="text-stone-500 font-medium">Ingresa tus credenciales para acceder a la selección real.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {error && (
                            <div className="p-4 text-sm text-red-700 bg-red-50 border-l-4 border-red-500 rounded shadow-sm animate-shake">
                                {error}
                            </div>
                        )}
                        <div className="space-y-3">
                            <Label htmlFor="email" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Correo Electrónico</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="tu@email.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="h-14 rounded-2xl border-stone-200 bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner border-opacity-60"
                            />
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between ml-1">
                                <Label htmlFor="password" className="text-stone-700 uppercase tracking-widest text-[10px] font-black">Contraseña</Label>
                                <Link href="/forgot-password" className="text-[10px] uppercase tracking-widest text-primary font-black hover:underline">
                                    ¿Olvidaste tu contraseña?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="h-14 rounded-2xl border-stone-200 bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner border-opacity-60"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            size="lg"
                            className="w-full h-16 bg-primary hover:bg-stone-900 text-white font-bold rounded-full transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-95 mt-4 text-lg"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : "ACCEDER AHORA"}
                        </Button>
                    </form>

                    <p className="text-center text-stone-500 text-sm font-medium">
                        ¿Aún no eres miembro?{" "}
                        <Link href="/register" className="text-primary font-black hover:underline ml-1 underline-offset-4 decoration-primary/30">
                            Crea tu cuenta aquí
                        </Link>
                    </p>
                </div>
            </div>

        </div>
    );
}
