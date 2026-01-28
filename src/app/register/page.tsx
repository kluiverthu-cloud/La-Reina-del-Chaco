"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft, CheckCircle, Crown } from "lucide-react";

interface FieldErrors {
    [key: string]: string[];
}

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData({ ...formData, [id]: value });
        if (fieldErrors[id]) setFieldErrors({ ...fieldErrors, [id]: [] });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setFieldErrors({});

        if (formData.password !== formData.confirmPassword) {
            setFieldErrors({ confirmPassword: ["Las contraseñas no coinciden"] });
            setLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/v1/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    email: formData.email,
                    password: formData.password,
                    phone: formData.phone || undefined,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                if (data.error?.details) setFieldErrors(data.error.details);
                else setError(data.error?.message || "Error al crear la cuenta");
                return;
            }

            const userRole = data.data.user.role;


            if (userRole === "ADMIN") {
                window.location.href = "/admin";
            } else {
                window.location.href = "/";
            }
        } catch (err: any) {
            setError("Error de conexión. Intenta de nuevo.");
        } finally {
            setLoading(false);
        }
    };

    const getFieldError = (field: string) => fieldErrors[field]?.[0];

    return (
        <div className="flex min-h-screen bg-black overflow-hidden font-sans">
            {/* Left side: Register Form */}
            <div className="w-full lg:w-1/2 flex flex-col bg-[#F4F4F2] px-6 py-12 md:px-20 md:py-16 justify-center relative overflow-y-auto max-h-screen">
                <Link href="/" className="absolute top-10 left-6 md:left-20 flex items-center text-stone-500 hover:text-primary transition-colors text-sm uppercase tracking-widest font-bold">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver
                </Link>

                <div className="max-w-md w-full mx-auto space-y-8 pt-10">
                    <div>
                        <div className="inline-block p-3 rounded-2xl bg-primary/10 mb-4 lg:hidden">
                            <Crown className="w-6 h-6 text-primary" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-serif text-stone-900 font-bold mb-3 tracking-tight">Crear Cuenta</h1>
                        <p className="text-stone-500 font-medium tracking-tight">Únete a la selección exclusiva de <span className="text-primary font-bold italic">La Reina del Chaco</span>.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                        {error && (
                            <div className="col-span-full p-4 text-sm text-red-700 bg-red-50 border-l-4 border-red-500 rounded shadow-sm">
                                {error}
                            </div>
                        )}

                        <div className="space-y-3">
                            <Label htmlFor="first_name" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Nombre</Label>
                            <Input
                                id="first_name"
                                required
                                value={formData.first_name}
                                onChange={handleChange}
                                placeholder="Tu nombre"
                                className={`h-12 rounded-2xl bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner ${getFieldError("first_name") ? "border-red-500" : "border-stone-200"}`}
                            />
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="last_name" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Apellido</Label>
                            <Input
                                id="last_name"
                                required
                                value={formData.last_name}
                                onChange={handleChange}
                                placeholder="Tu apellido"
                                className={`h-12 rounded-2xl bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner ${getFieldError("last_name") ? "border-red-500" : "border-stone-200"}`}
                            />
                        </div>

                        <div className="col-span-full space-y-3">
                            <Label htmlFor="email" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Correo Electrónico</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="tu@email.com"
                                className={`h-12 rounded-2xl bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner ${getFieldError("email") ? "border-red-500" : "border-stone-200"}`}
                            />
                        </div>

                        <div className="col-span-full space-y-3">
                            <Label htmlFor="phone" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Teléfono (opcional)</Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+591 7..."
                                className="h-12 rounded-2xl border-stone-200 bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner"
                            />
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="password" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="********"
                                className={`h-12 rounded-2xl bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner ${getFieldError("password") ? "border-red-500" : "border-stone-200"}`}
                            />
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="confirmPassword" className="text-stone-700 uppercase tracking-widest text-[10px] font-black ml-1">Confirmar</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                required
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="********"
                                className={`h-12 rounded-2xl bg-white px-5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner ${getFieldError("confirmPassword") ? "border-red-500" : "border-stone-200"}`}
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            size="lg"
                            className="col-span-full h-16 bg-primary hover:bg-stone-900 text-white font-bold rounded-full transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-95 mt-6 text-lg"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : "CREAR MI CUENTA REAL"}
                        </Button>
                    </form>

                    <p className="text-center text-stone-500 text-sm font-medium">
                        ¿Ya eres miembro?{" "}
                        <Link href="/login" className="text-primary font-black hover:underline ml-1 underline-offset-4 decoration-primary/30">
                            Inicia sesión aquí
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right side: Image & Features */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-stone-900 border-l border-stone-800">
                <Image
                    src="/images/hero-bg.png"
                    alt="Process"
                    fill
                    className="object-cover opacity-40 grayscale-[0.2]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent" />
                <div className="relative z-10 flex flex-col justify-center px-20">
                    <span className="text-primary tracking-[0.4em] uppercase text-xs font-black mb-6 border-b border-primary/30 pb-2 inline-block w-fit">
                        Privilegios de la Realeza
                    </span>
                    <h3 className="text-white text-5xl font-serif font-bold mb-12 tracking-tight leading-tight">Tu puerta a la <br /> <span className="text-primary italic">excelencia apícola</span></h3>
                    <ul className="space-y-8">
                        {[
                            "Acceso a la colección completa de mieles raras",
                            "Historial de pedidos y seguimiento VIP",
                            "Lanzamientos exclusivos antes que nadie",
                            "Asesoramiento personalizado de expertos"
                        ].map((benefit, i) => (
                            <li key={i} className="flex items-center text-stone-100 text-xl font-light tracking-wide">
                                <CheckCircle className="text-primary mr-5 h-7 w-7 shrink-0" />
                                {benefit}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
