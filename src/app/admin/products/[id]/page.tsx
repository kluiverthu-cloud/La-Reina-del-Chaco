"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save, Plus, Trash2, Upload } from "lucide-react";
import { formatPrice } from "@/lib/utils";

const HONEY_TYPES = [
  { value: "MULTIFLORAL", label: "Multifloral" },
  { value: "TOMILLO", label: "Tomillo" },
  { value: "EUCALIPTO", label: "Eucalipto" },
  { value: "ALGARROBO", label: "Algarrobo" },
  { value: "MONTE", label: "Monte" },
  { value: "CRUDA", label: "Cruda" },
];

interface Variant {
  id: string;
  name: string;
  weight_grams: number;
  price: number;
  compare_at_price: number | null;
  sku: string;
  stock: number;
  is_active: boolean;
}

interface ProductImage {
  id: string;
  url: string;
  alt_text: string;
  is_main: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  honey_type: string;
  is_active: boolean;
  is_featured: boolean;
  variants: Variant[];
  images: ProductImage[];
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [product, setProduct] = useState<Product | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    honey_type: "MULTIFLORAL",
    is_active: true,
    is_featured: false,
  });

  const [newVariant, setNewVariant] = useState({
    name: "",
    weight_grams: 500,
    price: 0,
    sku: "",
    stock: 0,
  });

  useEffect(() => {
    fetchProduct();
  }, [id]);

  async function fetchProduct() {
    try {
      const res = await fetch(`/api/v1/admin/products/${id}`);
      const data = await res.json();
      if (data.success) {
        setProduct(data.data);
        setForm({
          name: data.data.name,
          description: data.data.description,
          honey_type: data.data.honey_type,
          is_active: data.data.is_active,
          is_featured: data.data.is_featured,
        });
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/v1/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        fetchProduct();
      } else {
        const data = await res.json();
        setError(data.error?.message || "Error al guardar");
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setSaving(false);
    }
  }

  async function addVariant() {
    if (!newVariant.name || !newVariant.sku || newVariant.price <= 0) {
      setError("Completa todos los campos de la variante");
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/products/${id}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newVariant,
          price: Math.round(newVariant.price * 100), // Convert to cents
        }),
      });

      if (res.ok) {
        setNewVariant({ name: "", weight_grams: 500, price: 0, sku: "", stock: 0 });
        fetchProduct();
      } else {
        const data = await res.json();
        setError(data.error?.message || "Error al agregar variante");
      }
    } catch {
      setError("Error de conexión");
    }
  }

  async function deleteVariant(variantId: string) {
    if (!confirm("¿Eliminar esta variante?")) return;

    try {
      const res = await fetch(
        `/api/v1/admin/products/${id}/variants/${variantId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        fetchProduct();
      }
    } catch (error) {
      console.error("Error deleting variant:", error);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/v1/admin/products/${id}/images`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        fetchProduct();
      } else {
        const data = await res.json();
        setError(data.error?.message || "Error al subir imagen");
      }
    } catch {
      setError("Error de conexión");
    }
  }

  async function deleteImage(imageId: string) {
    if (!confirm("¿Eliminar esta imagen?")) return;

    try {
      const res = await fetch(`/api/v1/admin/products/${id}/images`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_id: imageId }),
      });
      if (res.ok) {
        fetchProduct();
      }
    } catch (error) {
      console.error("Error deleting image:", error);
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-48"></div>
          <div className="h-64 bg-stone-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8">
        <p className="text-red-600">Producto no encontrado</p>
        <Link href="/admin/products">
          <Button className="mt-4">Volver a productos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="inline-flex items-center text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver a productos
        </Link>
        <h1 className="text-3xl font-serif text-stone-900">Editar Producto</h1>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded text-sm mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Basic Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información básica</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={4}
                  className="w-full px-3 py-2 border border-input rounded-md text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="honey_type">Tipo de miel</Label>
                <select
                  id="honey_type"
                  value={form.honey_type}
                  onChange={(e) =>
                    setForm({ ...form, honey_type: e.target.value })
                  }
                  className="w-full h-10 px-3 border border-input rounded-md text-sm"
                >
                  {HONEY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Activo</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Destacado</span>
                </label>
              </div>

              <Button onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? "Guardando..." : "Guardar cambios"}
              </Button>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle>Imágenes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                {product.images.map((img) => (
                  <div key={img.id} className="relative group">
                    <div className="aspect-square relative rounded overflow-hidden bg-stone-100">
                      <Image
                        src={img.url}
                        alt={img.alt_text}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <button
                      onClick={() => deleteImage(img.id)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                    {img.is_main && (
                      <span className="absolute bottom-1 left-1 text-xs bg-primary text-white px-2 py-0.5 rounded">
                        Principal
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <label className="flex items-center justify-center gap-2 border-2 border-dashed border-stone-300 rounded-lg p-6 cursor-pointer hover:border-primary transition-colors">
                <Upload size={20} className="text-stone-400" />
                <span className="text-sm text-stone-500">Subir imagen</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Variants */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Variantes (Tamaños y Precios)</CardTitle>
            </CardHeader>
            <CardContent>
              {product.variants.length > 0 && (
                <div className="space-y-3 mb-6">
                  {product.variants.map((variant) => (
                    <div
                      key={variant.id}
                      className="flex items-center justify-between p-3 bg-stone-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{variant.name}</p>
                        <p className="text-sm text-stone-500">
                          {variant.weight_grams}g | SKU: {variant.sku} | Stock:{" "}
                          {variant.stock}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-primary">
                          {formatPrice(variant.price)}
                        </span>
                        <button
                          onClick={() => deleteVariant(variant.id)}
                          className="p-1 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-3">Agregar variante</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Nombre</Label>
                    <Input
                      value={newVariant.name}
                      onChange={(e) =>
                        setNewVariant({ ...newVariant, name: e.target.value })
                      }
                      placeholder="Ej: Frasco 500g"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Peso (gramos)</Label>
                    <Input
                      type="number"
                      value={newVariant.weight_grams}
                      onChange={(e) =>
                        setNewVariant({
                          ...newVariant,
                          weight_grams: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Precio (Bs.)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newVariant.price}
                      onChange={(e) =>
                        setNewVariant({
                          ...newVariant,
                          price: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">SKU</Label>
                    <Input
                      value={newVariant.sku}
                      onChange={(e) =>
                        setNewVariant({ ...newVariant, sku: e.target.value })
                      }
                      placeholder="MIEL-TOM-500"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Stock</Label>
                    <Input
                      type="number"
                      value={newVariant.stock}
                      onChange={(e) =>
                        setNewVariant({
                          ...newVariant,
                          stock: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>
                <Button onClick={addVariant} className="mt-3 w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar variante
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
