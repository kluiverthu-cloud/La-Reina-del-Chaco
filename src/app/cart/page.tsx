"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/store/use-cart";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
    const { items, removeItem, updateQuantity, getSubtotal, clearCart } = useCart();
    const subtotal = getSubtotal();

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-8 md:py-16">
                <h1 className="font-serif text-3xl md:text-4xl text-stone-900 mb-8">Shopping Cart</h1>

                {items.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                        <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-2xl">🛒</span>
                        </div>
                        <h2 className="text-xl font-medium text-stone-900 mb-2">Your cart is empty</h2>
                        <p className="text-stone-500 mb-8">Looks like you haven&apos;t added any sweet treats yet.</p>
                        <Link href="/products">
                            <Button size="lg" className="bg-primary text-white hover:bg-primary/90">
                                Start Shopping
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Cart Items List */}
                        <div className="lg:col-span-2 space-y-4">
                            {items.map((item) => (
                                <div key={item.variant_id} className="bg-white p-4 rounded-lg shadow-sm flex gap-4">
                                    <div className="relative w-24 h-24 bg-stone-100 rounded-md overflow-hidden flex-shrink-0">
                                        {item.variant?.product_image ? (
                                            <Image
                                                src={item.variant.product_image}
                                                alt={item.variant?.product_name || 'Producto'}
                                                fill
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                                                No Image
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 flex flex-col justify-between">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-medium text-stone-900">
                                                    <Link href={`/products/${item.variant?.product_slug || ''}`} className="hover:underline">
                                                        {item.variant?.product_name || 'Producto'}
                                                    </Link>
                                                </h3>
                                                <p className="text-sm text-stone-500">{item.variant?.name}</p>
                                            </div>
                                            <button
                                                onClick={() => removeItem(item.variant_id)}
                                                className="text-stone-400 hover:text-red-500 transition-colors"
                                                aria-label="Remove item"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-end mt-4">
                                            <div className="flex items-center border border-stone-200 rounded-md">
                                                <button
                                                    onClick={() => updateQuantity(item.variant_id, Math.max(1, item.quantity - 1))}
                                                    className="p-1 hover:bg-stone-100 text-stone-600"
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span className="px-3 text-sm font-medium w-8 text-center">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                                                    className="p-1 hover:bg-stone-100 text-stone-600"
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                            <div className="font-medium text-stone-900">
                                                {formatPrice(item.subtotal)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="flex justify-end pt-2">
                                <Button
                                    variant="ghost"
                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                    onClick={clearCart}
                                >
                                    Clear Cart
                                </Button>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white p-6 rounded-lg shadow-sm sticky top-24">
                                <h3 className="text-lg font-serif font-medium mb-4">Order Summary</h3>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-stone-600">
                                        <span>Subtotal</span>
                                        <span>{formatPrice(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-stone-600">
                                        <span>Shipping</span>
                                        <span className="text-sm">Calculated at checkout</span>
                                    </div>
                                    <div className="border-t border-stone-100 pt-3 flex justify-between font-bold text-lg text-stone-900">
                                        <span>Total</span>
                                        <span>{formatPrice(subtotal)}</span>
                                    </div>
                                </div>

                                <Link href="/checkout" className="w-full">
                                    <Button className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg">
                                        Checkout <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </Link>

                                <div className="mt-6 flex items-center justify-center gap-2 text-stone-400">
                                    {/* Payment icons could go here */}
                                    <div className="text-xs text-center">Secure Checkout</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
