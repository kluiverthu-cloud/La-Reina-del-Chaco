"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/store/use-cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function CartSidebar() {
    const router = useRouter();
    const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal } = useCart();

    const handleCheckout = () => {
        closeCart();
        router.push("/checkout");
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                onClick={closeCart}
            />

            {/* Sidebar */}
            <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col transform transition-transform animate-in slide-in-from-right duration-300">

                {/* Header */}
                <div className="p-8 border-b border-stone-100 flex justify-between items-center bg-[#F4F4F2]/50">
                    <div className="flex flex-col">
                        <h2 className="font-serif text-3xl font-bold text-stone-900 tracking-tighter">Mi Carrito</h2>
                        <p className="text-[10px] uppercase tracking-[0.2em] font-black text-primary mt-1">Selección Real</p>
                    </div>
                    <button
                        onClick={() => closeCart()}
                        className="p-3 rounded-full hover:bg-white hover:shadow-md transition-all group active:scale-95"
                        aria-label="Cerrar carrito"
                    >
                        <X className="h-6 w-6 text-stone-400 group-hover:text-primary group-hover:rotate-90 transition-all duration-300" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-stone-400 space-y-4">
                            <span className="text-6xl">🍯</span>
                            <p className="text-lg">Your hive is empty.</p>
                            <Button variant="outline" onClick={closeCart}>Continue Shopping</Button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4">
                                    {/* Image */}
                                    <div className="relative w-20 h-24 bg-[#F9F9F7] shrink-0 border border-stone-100">
                                        {item.variant.product_image && (
                                            <Image
                                                src={item.variant.product_image}
                                                alt={item.variant.product_name}
                                                fill
                                                className="object-contain p-2"
                                            />
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <div>
                                                <h4 className="font-serif font-bold text-stone-900">{item.variant.product_name}</h4>
                                                <p className="text-sm text-stone-500">{item.variant.name}</p>
                                            </div>
                                            <p className="font-bold text-stone-900">{formatPrice(item.subtotal)}</p>
                                        </div>

                                        <div className="flex justify-between items-center mt-3">
                                            <div className="flex items-center border border-stone-200 h-8">
                                                <button
                                                    className="px-2 hover:bg-stone-50 h-full flex items-center"
                                                    onClick={() => {
                                                        const newQuantity = Math.max(1, item.quantity - 1);
                                                        updateQuantity(item.variant_id, newQuantity);
                                                    }}
                                                >
                                                    <Minus className="h-3 w-3" />
                                                </button>
                                                <span className="px-2 text-sm font-medium w-8 text-center">{item.quantity}</span>
                                                <button
                                                    className="px-2 hover:bg-stone-50 h-full flex items-center"
                                                    onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                                                >
                                                    <Plus className="h-3 w-3" />
                                                </button>
                                            </div>
                                            <button
                                                onClick={() => removeItem(item.variant_id)}
                                                className="text-stone-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="p-8 border-t border-stone-100 bg-[#F4F4F2]/50">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-stone-500 font-medium uppercase tracking-widest text-[10px]">Subtotal</span>
                            <span className="font-serif text-2xl font-bold text-primary">{formatPrice(getSubtotal())}</span>
                        </div>
                        <p className="text-[10px] text-stone-400 mb-8 text-center italic">Envío e impuestos calculados al finalizar el pedido.</p>
                        <Button
                            className="w-full h-16 rounded-full bg-stone-900 hover:bg-primary text-white font-bold uppercase tracking-[0.2em] text-xs shadow-xl transition-all active:scale-95"
                            onClick={handleCheckout}
                        >
                            Finalizar Pedido
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
