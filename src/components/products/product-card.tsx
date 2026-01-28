import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ProductListItemDTO } from "@/types";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
    product: ProductListItemDTO;
}

export function ProductCard({ product }: ProductCardProps) {
    return (
        <div className="group relative flex flex-col md:flex-row items-center gap-6 bg-white p-6 honeycomb-border shadow-md hover:shadow-xl transition-all duration-300">
            {/* Circular Image Container */}
            <div className="relative w-40 h-40 md:w-48 md:h-48 shrink-0 rounded-full border-4 border-primary overflow-hidden bg-white shadow-inner order-1 md:order-2">
                {product.main_image ? (
                    <Image
                        src={product.main_image}
                        alt={product.name}
                        fill
                        className="object-contain p-2 transition-transform duration-700 group-hover:scale-110"
                        unoptimized
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-stone-300">
                        No Image
                    </div>
                )}
            </div>

            {/* Info Section */}
            <div className="flex-1 space-y-3 order-2 md:order-1 text-center md:text-left">
                <h3 className="font-serif text-2xl font-bold text-primary group-hover:text-stone-900 transition-colors duration-300">
                    <Link href={`/products/${product.slug}`}>
                        {product.name}
                    </Link>
                </h3>

                <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-stone-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        <p className="text-sm font-bold">A partir de: <span className="underline decoration-primary decoration-2 underline-offset-4">{formatPrice(product.min_price)}</span></p>
                    </div>
                    <div className="flex items-center gap-2 text-stone-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                        <p className="text-xs uppercase tracking-widest font-bold">Miel Multifloral</p>
                    </div>
                    <div className="flex items-center gap-2 text-stone-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                        <p className="text-xs italic">Chaco Boliviano</p>
                    </div>
                </div>

                <div className="pt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                    <Link href={`/products/${product.slug}`}>
                        <Button className="rounded-full px-6 bg-primary hover:bg-stone-900 text-white border-none shadow-md transition-all active:scale-95">
                            Ver Detalles
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
