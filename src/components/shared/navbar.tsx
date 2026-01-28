"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Search, User, Menu, Crown, LogOut, Settings, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/use-cart";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const { openCart, getTotalItems } = useCart();
    const cartCount = getTotalItems();
    const supabase = createSupabaseBrowserClient();
    const router = useRouter();

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        fetchUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            subscription.unsubscribe();
        };
    }, [supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setIsMenuOpen(false);
        setShowLogoutConfirm(false);
        router.push("/login"); // Redirect to login as requested
    };

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
                isScrolled
                    ? "bg-white/95 backdrop-blur-md py-3 text-stone-900 shadow-sm border-primary/20"
                    : "bg-transparent py-5 text-white border-transparent"
            )}
        >
            <div className="container mx-auto px-4 flex items-center justify-between">
                {/* Mobile Menu */}
                <div className="md:hidden">
                    <Button variant="ghost" size="icon" className={cn(isScrolled ? "text-stone-800" : "text-white")}>
                        <Menu className="h-6 w-6" />
                    </Button>
                </div>

                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <div className={cn(
                        "p-1.5 rounded-full transition-colors border-2",
                        isScrolled ? "border-primary text-primary" : "border-white text-white"
                    )}>
                        <Crown className="h-6 w-6" />
                    </div>
                    <div className="flex flex-col">
                        <span
                            className={cn(
                                "font-serif text-xl font-bold tracking-tight transition-colors uppercase leading-tight",
                                isScrolled ? "text-stone-900" : "text-white"
                            )}
                        >
                            La Reina del Chaco
                        </span>
                        <span
                            className={cn(
                                "hidden md:block text-[0.55rem] tracking-[0.4em] uppercase font-bold text-center md:text-left",
                                isScrolled ? "text-primary" : "text-white/80"
                            )}
                        >
                            Miel Pura Natural
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-12">
                    <Link
                        href="/products"
                        className={cn(
                            "text-sm font-medium uppercase tracking-widest hover:text-primary transition-colors",
                            isScrolled ? "text-stone-700" : "text-white/90"
                        )}
                    >
                        Tienda
                    </Link>
                    <Link
                        href="/about"
                        className={cn(
                            "text-sm font-medium uppercase tracking-widest hover:text-primary transition-colors",
                            isScrolled ? "text-stone-700" : "text-white/90"
                        )}
                    >
                        Nosotros
                    </Link>
                    <Link
                        href="/contact"
                        className={cn(
                            "text-sm font-medium uppercase tracking-widest hover:text-primary transition-colors",
                            isScrolled ? "text-stone-700" : "text-white/90"
                        )}
                    >
                        Contacto
                    </Link>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-3 relative">
                    {/* User Menu Trigger */}
                    <div className="relative">
                        <Button
                            onClick={() => user ? setIsMenuOpen(!isMenuOpen) : router.push("/login")}
                            variant="ghost"
                            size="icon"
                            className={cn(
                                "hover:text-primary transition-all hover:scale-110",
                                isScrolled ? "text-stone-800" : "text-white",
                                isMenuOpen && "text-primary scale-110"
                            )}
                        >
                            <User className="h-5 w-5" />
                        </Button>

                        {/* Floating User Menu */}
                        {user && isMenuOpen && (
                            <div className="absolute right-0 mt-4 w-72 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-stone-100 overflow-hidden py-2 animate-in fade-in zoom-in-95 duration-200 z-[100]">
                                <div className="px-6 py-4 border-b border-stone-50 bg-stone-50/50">
                                    <p className="text-[10px] uppercase tracking-[0.2em] font-black text-stone-400 mb-1">Sesión Real</p>
                                    <p className="text-stone-900 font-bold truncate text-sm">{user.email}</p>
                                </div>
                                <div className="p-2">
                                    <Link href="/orders" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-stone-600 hover:bg-primary/5 hover:text-primary rounded-2xl transition-all group font-medium">
                                        <ShoppingBag className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                        Mis Pedidos
                                    </Link>
                                    <Link href="/account" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-stone-600 hover:bg-primary/5 hover:text-primary rounded-2xl transition-all group font-medium">
                                        <Settings className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                                        Configuración Cuenta
                                    </Link>
                                    <div className="h-px bg-stone-50 my-2 mx-4" />
                                    <button
                                        onClick={() => {
                                            setShowLogoutConfirm(true);
                                            setIsMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-2xl transition-all group font-bold"
                                    >
                                        <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        Cerrar Sesión Real
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Cart Button */}
                    <div className="relative">
                        <Button
                            variant="ghost"
                            size="icon"
                            className={cn("hover:text-primary relative transition-all hover:scale-110", isScrolled ? "text-stone-800" : "text-white")}
                            onClick={openCart}
                        >
                            <ShoppingBag className="h-5 w-5" />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold shadow-sm">
                                    {cartCount}
                                </span>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Logout Confirmation Modal Overlay */}
                {showLogoutConfirm && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center px-4">
                        <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-500" onClick={() => setShowLogoutConfirm(false)} />
                        <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full relative z-10 shadow-[0_30px_70px_rgba(0,0,0,0.5)] animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 text-center border border-white/20">
                            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                                <LogOut className="w-12 h-12 text-primary" />
                            </div>
                            <h3 className="font-serif text-3xl font-bold text-stone-900 mb-4">¿Deseas salir?</h3>
                            <p className="text-stone-500 mb-10 font-light italic leading-relaxed px-2">"Tu presencia aquí es un tesoro. Tu sesión se cerrará de forma segura hasta tu próximo retorno."</p>
                            <div className="flex flex-col gap-4">
                                <Button
                                    onClick={handleLogout}
                                    className="rounded-full h-14 font-black bg-primary hover:bg-stone-900 text-white border-none shadow-xl transition-all uppercase tracking-widest text-xs"
                                >
                                    CERRAR SESIÓN AHORA
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => setShowLogoutConfirm(false)}
                                    className="rounded-full h-14 font-bold text-stone-400 hover:text-stone-900 transition-colors uppercase tracking-widest text-[10px]"
                                >
                                    CONTINUAR EN MI CUENTA
                                </Button>
                            </div>
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="absolute top-8 right-8 p-2 rounded-full hover:bg-stone-100 transition-colors text-stone-300"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
