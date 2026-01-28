"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useParams, notFound } from "next/navigation";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { formatPrice, cn } from "@/lib/utils";
import { useCart } from "@/store/use-cart";
import { productsApi } from "@/lib/api";
import { ProductDTO, CartItemDTO } from "@/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [activeAccordion, setActiveAccordion] = useState<string | null>(null);
  const [orderStatus, setOrderStatus] = useState<string | null>(null);

  const { addItem } = useCart();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      const response = await productsApi.getBySlug(slug);

      if (response.success && response.data) {
        setProduct(response.data);
        if (response.data.variants.length > 0) {
          setSelectedVariantId(response.data.variants[0].id);
        }

        // Check if user has orders for this product
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const ordersRes = await fetch("/api/v1/orders");
            const ordersData = await ordersRes.json();

            if (ordersData.items) {
              // Find latest order (the list is already ordered by date desc in the API)
              const relevantOrder = ordersData.items.find((o: any) => o.status !== 'CANCELLED');
              if (relevantOrder) {
                const status = relevantOrder.status === 'SHIPPED' ? 'Enviado' : 'Pendiente de envío';
                setOrderStatus(status);
              }
            }
          }
        } catch (e) {
          console.error("Error fetching order status", e);
        }
      } else {
        setError(true);
      }
      setLoading(false);
    }

    loadProduct();
  }, [slug, supabase]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F4F4F2]">
        <Navbar />
        <div className="pt-40 pb-20 container mx-auto px-4">
          <div className="flex flex-col justify-center items-center h-96 space-y-4">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <div className="text-xl font-serif text-stone-400 animate-pulse">Destilando dulzura...</div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#F4F4F2]">
        <Navbar />
        <div className="pt-40 pb-20 container mx-auto px-4 text-center">
          <span className="text-8xl mb-6 block">🍯</span>
          <h1 className="font-serif text-4xl text-stone-900 font-bold mb-4">Miel no encontrada</h1>
          <p className="text-stone-600 mb-10 max-w-md mx-auto">La variedad que buscas ha volado de nuestro panal. Intenta con otra de nuestras selecciones.</p>
          <Button asChild className="rounded-full px-8 py-6 h-auto text-lg font-bold shadow-xl">
            <Link href="/products">Explorar el Catálogo</Link>
          </Button>
        </div>
        <Footer />
      </main>
    );
  }

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const mainImage = product.images.find((img) => img.is_main) || product.images[0];

  const handleAddToCart = () => {
    if (!selectedVariant) return;

    const item: CartItemDTO = {
      id: crypto.randomUUID(),
      variant_id: selectedVariant.id,
      quantity: quantity,
      unit_price: selectedVariant.price,
      subtotal: selectedVariant.price * quantity,
      variant: {
        id: selectedVariant.id,
        name: selectedVariant.name,
        product_id: product.id,
        product_name: product.name,
        product_slug: product.slug,
        product_image: mainImage?.url || null,
        price: selectedVariant.price,
        stock: selectedVariant.stock,
      },
    };
    addItem(item);
  };

  return (
    <main className="min-h-screen bg-[#F4F4F2]">
      <Navbar />

      <div className="pt-32 lg:pt-48 pb-20 container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 max-w-7xl mx-auto">
          {/* Gallery (Left) */}
          <div className="lg:col-span-7 space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="relative aspect-square bg-white honeycomb-border p-1 shadow-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-stone-50 opacity-50" />
              <Image
                src={mainImage?.url || "/images/honey-jar.png"}
                alt={product.name}
                fill
                className="object-contain p-12 transition-transform duration-700 group-hover:scale-105"
                unoptimized
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img) => (
                  <div
                    key={img.id}
                    className="relative aspect-square bg-white honeycomb-border p-1 cursor-pointer transition-all hover:scale-105 hover:shadow-lg"
                  >
                    <Image src={img.url} alt={img.alt_text} fill className="object-cover" unoptimized />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details (Right) */}
          <div className="lg:col-span-5 flex flex-col pt-4 animate-in fade-in slide-in-from-right-8 duration-700">
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 w-fit">
              <span className="text-[10px] tracking-[0.3em] uppercase font-bold text-primary">Edición Premium</span>
            </div>
            <h1 className="font-serif text-5xl lg:text-7xl text-stone-900 font-bold mb-3 tracking-tighter uppercase">{product.name}</h1>
            <p className="text-primary font-bold text-sm mb-8 uppercase tracking-[0.4em] italic">
              {product.honey_type} Collection
            </p>

            <div className="flex items-center gap-6 mb-10 pb-10 border-b border-stone-200">
              <p className="text-4xl font-serif text-primary font-bold">
                {selectedVariant ? formatPrice(selectedVariant.price) : ""}
              </p>
              <div className="h-full w-[1px] bg-stone-200" />
              <div className="flex items-center gap-1 text-yellow-500">
                {"★★★★★".split("").map((s, i) => <span key={i} className="text-xl">★</span>)}
                <span className="text-xs text-stone-400 font-bold ml-2">(4.9/5)</span>
              </div>
            </div>

            <p className="text-stone-600 leading-relaxed mb-10 text-lg font-light italic">
              "{product.description}"
            </p>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mb-10">
                <label className="block text-xs font-black uppercase tracking-[0.2em] mb-4 text-stone-400 ml-1">Seleccionar Formato</label>
                <div className="flex gap-4 flex-wrap">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariantId(variant.id)}
                      disabled={variant.stock === 0}
                      className={cn(
                        "px-8 py-3 rounded-2xl border-2 transition-all font-bold text-sm",
                        selectedVariantId === variant.id
                          ? "border-primary text-primary bg-primary/5 shadow-lg scale-105"
                          : variant.stock === 0
                            ? "border-stone-100 text-stone-300 cursor-not-allowed bg-stone-50"
                            : "border-stone-200 text-stone-500 hover:border-primary/50 hover:bg-white"
                      )}
                    >
                      {variant.name}
                      {variant.stock === 0 && " (Agotado)"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4 mb-4">
              <div className="flex bg-white rounded-3xl border-2 border-stone-100 px-2 py-1 items-center shadow-inner">
                <button
                  className="w-10 h-14 flex items-center justify-center text-xl hover:text-primary transition-colors font-bold"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                <button
                  className="w-10 h-14 flex items-center justify-center text-xl hover:text-primary transition-colors font-bold"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>
              <Button
                size="lg"
                className="flex-1 h-16 text-lg font-bold rounded-full shadow-2xl hover:scale-[1.02] active:scale-95 transition-all bg-primary hover:bg-stone-900 uppercase tracking-widest"
                onClick={handleAddToCart}
                disabled={!selectedVariant || selectedVariant.stock === 0}
              >
                {selectedVariant?.stock === 0 ? "Agotado" : "Agregar al Carrito"}
              </Button>
            </div>

            {/* Stock info */}
            {selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5 && (
              <p className="text-orange-600 text-xs font-bold mb-10 ml-4 animate-pulse">
                ⏳ ¡Solo quedan {selectedVariant.stock} unidades disponibles!
              </p>
            )}

            {/* Accordions */}
            <div className="border-t border-stone-200 mt-10">
              <div className="py-5 border-b border-stone-200 cursor-pointer group">
                <div className="flex justify-between items-center" onClick={() => setActiveAccordion(activeAccordion === 'nutritional' ? null : 'nutritional')}>
                  <span className="font-serif text-lg flex items-center gap-3">
                    <span className="p-1.5 bg-stone-100 rounded-lg group-hover:bg-primary/10 transition-colors">🧬</span>
                    Información Nutricional
                  </span>
                  <span className={cn("text-xl transition-transform duration-300", activeAccordion === 'nutritional' ? 'rotate-45 text-primary' : 'group-hover:text-primary')}>+</span>
                </div>
                {activeAccordion === 'nutritional' && (
                  <div className="py-4 animate-in slide-in-from-top-2 duration-300">
                    <div className="bg-stone-50 p-6 rounded-2xl space-y-3 text-sm text-stone-600 font-light leading-relaxed">
                      <p>Nuestra miel es 100% pura y natural, sin aditivos ni azúcares añadidos. Cosechada en el corazón del Chaco.</p>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200">
                        <div className="text-stone-400">Energía</div>
                        <div className="text-right font-bold text-stone-900">304 kcal</div>
                        <div className="text-stone-400">Carbohidratos</div>
                        <div className="text-right font-bold text-stone-900">82.4g</div>
                        <div className="text-stone-400">Azúcares Nat.</div>
                        <div className="text-right font-bold text-stone-900">80g</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="py-5 border-b border-stone-200 cursor-pointer group">
                <div className="flex justify-between items-center" onClick={() => setActiveAccordion(activeAccordion === 'shipping' ? null : 'shipping')}>
                  <span className="font-serif text-lg flex items-center gap-3">
                    <span className="p-1.5 bg-stone-100 rounded-lg group-hover:bg-primary/10 transition-colors">🚚</span>
                    Estado de envío
                  </span>
                  <span className={cn("text-xl transition-transform duration-300", activeAccordion === 'shipping' ? 'rotate-45 text-primary' : 'group-hover:text-primary')}>+</span>
                </div>
                {activeAccordion === 'shipping' && (
                  <div className="py-4 animate-in slide-in-from-top-2 duration-300">
                    {orderStatus ? (
                      <div className="bg-primary/5 border-2 border-dashed border-primary/20 p-6 rounded-3xl flex flex-col items-center text-center">
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-lg text-xl",
                          orderStatus === 'Enviado' ? 'bg-green-500 text-white' : 'bg-primary text-white animate-pulse'
                        )}>
                          {orderStatus === 'Enviado' ? '✔️' : '📦'}
                        </div>
                        <p className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-400 mb-1">Estatus de tu último pedido</p>
                        <h4 className="font-serif text-2xl font-bold text-stone-900 mb-2">
                          {orderStatus}
                        </h4>
                        <p className="text-sm text-stone-500 max-w-[280px] font-light">
                          {orderStatus === 'Pendiente de envío'
                            ? 'Tu pedido está siendo preparado con dedicación en nuestras bodegas del Chaco.'
                            : '¡Tu miel ya está en camino! Nos aseguramos de que llegue perfecta a tu mesa.'}
                        </p>
                        <Button variant="link" size="sm" className="mt-4 text-primary font-bold tracking-widest text-[10px] uppercase hover:decoration-solid" asChild>
                          <Link href="/orders">Ir al historial completo</Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="bg-stone-50 p-6 rounded-2xl text-sm text-stone-600 font-light leading-relaxed">
                        <p className="mb-4">Realizamos envíos seguros desde el Chaco Boliviano.</p>
                        <ul className="space-y-3">
                          <li className="flex items-start gap-3">
                            <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />
                            <span>Entrega estimada: 3-5 días hábiles a nivel nacional.</span>
                          </li>
                          <li className="flex items-start gap-3">
                            <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />
                            <span>Embalaje biodegradable reforzado para máxima protección.</span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
