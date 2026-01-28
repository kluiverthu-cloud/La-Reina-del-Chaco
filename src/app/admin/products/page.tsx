"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface ProductVariant {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface ProductImage {
  id: string;
  url: string;
  is_main: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  honey_type: string;
  is_active: boolean;
  is_featured: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
  created_at: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch("/api/v1/admin/products");
      const data = await res.json();
      if (data.success) {
        setProducts(data.data.items || []);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(product: Product) {
    try {
      const res = await fetch(`/api/v1/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !product.is_active }),
      });
      if (res.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error("Error updating product:", error);
    }
  }

  async function deleteProduct(id: string) {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return;

    try {
      const res = await fetch(`/api/v1/admin/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  }

  function getMainImage(images: ProductImage[]) {
    const main = images.find((img) => img.is_main);
    return main?.url || images[0]?.url || "/placeholder.png";
  }

  function getLowestPrice(variants: ProductVariant[]) {
    if (variants.length === 0) return 0;
    return Math.min(...variants.map((v) => v.price));
  }

  function getTotalStock(variants: ProductVariant[]) {
    return variants.reduce((acc, v) => acc + v.stock, 0);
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

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif text-stone-900">Productos</h1>
          <p className="text-stone-500 mt-1">Gestiona tu catálogo de productos</p>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Producto
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-stone-500 mb-4">No hay productos aún</p>
            <Link href="/admin/products/new">
              <Button>Crear primer producto</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Todos los productos ({products.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Producto
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Tipo
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Precio
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Stock
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Estado
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-stone-500">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-stone-100 hover:bg-stone-50"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 relative rounded overflow-hidden bg-stone-100">
                            <Image
                              src={getMainImage(product.images)}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-stone-900">
                              {product.name}
                            </p>
                            <p className="text-xs text-stone-400">
                              {product.variants.length} variantes
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-stone-600 capitalize">
                          {product.honey_type.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium">
                          {formatPrice(getLowestPrice(product.variants))}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-sm ${
                            getTotalStock(product.variants) > 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {getTotalStock(product.variants)} unidades
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                            product.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {product.is_active ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => toggleActive(product)}
                            className="p-2 text-stone-400 hover:text-stone-600"
                            title={product.is_active ? "Desactivar" : "Activar"}
                          >
                            {product.is_active ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                          <Link href={`/admin/products/${product.id}`}>
                            <button className="p-2 text-stone-400 hover:text-blue-600">
                              <Edit size={16} />
                            </button>
                          </Link>
                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="p-2 text-stone-400 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
