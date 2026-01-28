"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Eye, EyeOff, X, Save } from "lucide-react";

interface PageContent {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  is_active: boolean;
  updated_at: string;
}

const DEFAULT_PAGES = [
  { slug: "about", title: "Nuestra Historia", subtitle: "Conoce nuestra tradición" },
  { slug: "beekeepers", title: "Apicultores", subtitle: "Nuestro equipo de expertos" },
  { slug: "faq", title: "Preguntas Frecuentes", subtitle: "Resolvemos tus dudas" },
  { slug: "privacy", title: "Política de Privacidad", subtitle: "" },
  { slug: "terms", title: "Términos de Servicio", subtitle: "" },
];

export default function AdminPagesPage() {
  const [pages, setPages] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);

  const [form, setForm] = useState({
    slug: "",
    title: "",
    subtitle: "",
    content: "",
  });

  useEffect(() => {
    fetchPages();
  }, []);

  async function fetchPages() {
    try {
      const res = await fetch("/api/v1/admin/pages");
      const data = await res.json();
      if (data.success) {
        setPages(data.data.items || []);
      }
    } catch (error) {
      console.error("Error fetching pages:", error);
    } finally {
      setLoading(false);
    }
  }

  async function createPage() {
    if (!form.slug || !form.title || !form.content) return;

    try {
      const res = await fetch("/api/v1/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setShowNew(false);
        setForm({ slug: "", title: "", subtitle: "", content: "" });
        fetchPages();
      }
    } catch (error) {
      console.error("Error creating page:", error);
    }
  }

  async function createDefaultPage(page: (typeof DEFAULT_PAGES)[0]) {
    try {
      const res = await fetch("/api/v1/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: page.slug,
          title: page.title,
          subtitle: page.subtitle,
          content: `<p>Contenido de ${page.title}</p>`,
          is_active: true,
        }),
      });

      if (res.ok) {
        fetchPages();
      }
    } catch (error) {
      console.error("Error creating page:", error);
    }
  }

  async function toggleActive(page: PageContent) {
    try {
      const res = await fetch(`/api/v1/admin/pages/${page.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !page.is_active }),
      });

      if (res.ok) {
        fetchPages();
      }
    } catch (error) {
      console.error("Error updating page:", error);
    }
  }

  async function deletePage(slug: string) {
    if (!confirm("¿Eliminar esta página?")) return;

    try {
      const res = await fetch(`/api/v1/admin/pages/${slug}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchPages();
      }
    } catch (error) {
      console.error("Error deleting page:", error);
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getMissingPages() {
    const existing = pages.map((p) => p.slug);
    return DEFAULT_PAGES.filter((p) => !existing.includes(p.slug));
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
          <h1 className="text-3xl font-serif text-stone-900">Páginas</h1>
          <p className="text-stone-500 mt-1">
            Gestiona el contenido de las páginas de tu tienda
          </p>
        </div>
        {!showNew && (
          <Button onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Página
          </Button>
        )}
      </div>

      {showNew && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Nueva página</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <Label>Slug (URL) *</Label>
                <Input
                  value={form.slug}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                    })
                  }
                  placeholder="mi-pagina"
                />
                <p className="text-xs text-stone-400 mt-1">
                  URL: /mi-pagina
                </p>
              </div>
              <div>
                <Label>Título *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Título de la página"
                />
              </div>
              <div className="md:col-span-2">
                <Label>Subtítulo</Label>
                <Input
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm({ ...form, subtitle: e.target.value })
                  }
                  placeholder="Opcional"
                />
              </div>
              <div className="md:col-span-2">
                <Label>Contenido *</Label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={6}
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md text-sm"
                  placeholder="Contenido de la página..."
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={createPage}>
                <Save className="w-4 h-4 mr-2" />
                Crear página
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowNew(false);
                  setForm({ slug: "", title: "", subtitle: "", content: "" });
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {getMissingPages().length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Páginas recomendadas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-stone-500 mb-4">
              Estas páginas son comunes en tiendas en línea. Haz clic para
              crearlas rápidamente:
            </p>
            <div className="flex flex-wrap gap-2">
              {getMissingPages().map((page) => (
                <Button
                  key={page.slug}
                  variant="outline"
                  size="sm"
                  onClick={() => createDefaultPage(page)}
                >
                  + {page.title}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Páginas existentes ({pages.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {pages.length === 0 ? (
            <p className="text-center text-stone-500 py-8">
              No hay páginas creadas
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Página
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      URL
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Actualizado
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
                  {pages.map((page) => (
                    <tr
                      key={page.id}
                      className="border-b border-stone-100 hover:bg-stone-50"
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium">{page.title}</p>
                        {page.subtitle && (
                          <p className="text-xs text-stone-400">
                            {page.subtitle}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <code className="text-sm text-primary">/{page.slug}</code>
                      </td>
                      <td className="py-3 px-4 text-sm text-stone-500">
                        {formatDate(page.updated_at)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                            page.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {page.is_active ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => toggleActive(page)}
                            className="p-2 text-stone-400 hover:text-stone-600"
                            title={page.is_active ? "Desactivar" : "Activar"}
                          >
                            {page.is_active ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                          <Link href={`/admin/pages/${page.slug}`}>
                            <button className="p-2 text-stone-400 hover:text-blue-600">
                              <Edit size={16} />
                            </button>
                          </Link>
                          <button
                            onClick={() => deletePage(page.slug)}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
