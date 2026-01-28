"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";

const HONEY_TYPES = [
  { value: "MULTIFLORAL", label: "Multifloral" },
  { value: "TOMILLO", label: "Tomillo" },
  { value: "EUCALIPTO", label: "Eucalipto" },
  { value: "ALGARROBO", label: "Algarrobo" },
  { value: "MONTE", label: "Monte" },
  { value: "CRUDA", label: "Cruda" },
];

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    honey_type: "MULTIFLORAL",
    is_featured: false,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/v1/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push(`/admin/products/${data.data.id}`);
      } else {
        setError(data.error?.message || "Error al crear el producto");
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="inline-flex items-center text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver a productos
        </Link>
        <h1 className="text-3xl font-serif text-stone-900">Nuevo Producto</h1>
        <p className="text-stone-500 mt-1">
          Crea un nuevo producto para tu tienda
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Información básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Nombre del producto *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ej: Miel de Tomillo Premium"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción *</Label>
              <textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe tu producto..."
                rows={4}
                required
                className="w-full px-3 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="honey_type">Tipo de miel *</Label>
              <select
                id="honey_type"
                value={form.honey_type}
                onChange={(e) =>
                  setForm({ ...form, honey_type: e.target.value })
                }
                className="w-full h-10 px-3 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {HONEY_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_featured"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
                className="w-4 h-4"
              />
              <Label htmlFor="is_featured" className="cursor-pointer">
                Producto destacado (mostrar en la página principal)
              </Label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Guardando..." : "Crear producto"}
              </Button>
              <Link href="/admin/products">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>

      <p className="text-sm text-stone-500 mt-4">
        Después de crear el producto podrás agregar variantes (tamaños y
        precios) e imágenes.
      </p>
    </div>
  );
}
