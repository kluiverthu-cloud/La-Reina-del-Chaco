"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save, ExternalLink } from "lucide-react";

interface PageContent {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  content: string;
  image_url: string | null;
  is_active: boolean;
}

export default function EditPagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState<PageContent | null>(null);

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    content: "",
    image_url: "",
    is_active: true,
  });

  useEffect(() => {
    fetchPage();
  }, [slug]);

  async function fetchPage() {
    try {
      const res = await fetch(`/api/v1/admin/pages/${slug}`);
      const data = await res.json();
      if (data.success) {
        setPage(data.data);
        setForm({
          title: data.data.title,
          subtitle: data.data.subtitle || "",
          content: data.data.content,
          image_url: data.data.image_url || "",
          is_active: data.data.is_active,
        });
      }
    } catch (error) {
      console.error("Error fetching page:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/pages/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          subtitle: form.subtitle || null,
          content: form.content,
          image_url: form.image_url || null,
          is_active: form.is_active,
        }),
      });

      if (res.ok) {
        router.push("/admin/pages");
      }
    } catch (error) {
      console.error("Error saving page:", error);
    } finally {
      setSaving(false);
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

  if (!page) {
    return (
      <div className="p-8">
        <p className="text-red-600">Página no encontrada</p>
        <Link href="/admin/pages">
          <Button className="mt-4">Volver a páginas</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <Link
          href="/admin/pages"
          className="inline-flex items-center text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver a páginas
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-serif text-stone-900">
            Editar: {page.title}
          </h1>
          <Link
            href={`/${page.slug}`}
            target="_blank"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            Ver página <ExternalLink size={14} />
          </Link>
        </div>
        <p className="text-stone-500 mt-1">
          URL: <code className="text-primary">/{page.slug}</code>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contenido de la página</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <Label>Subtítulo</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="Opcional"
              />
            </div>
          </div>

          <div>
            <Label>URL de imagen (opcional)</Label>
            <Input
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="https://..."
            />
            <p className="text-xs text-stone-400 mt-1">
              Imagen de cabecera para la página
            </p>
          </div>

          <div>
            <Label>Contenido *</Label>
            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              rows={15}
              className="w-full mt-1 px-3 py-2 border border-input rounded-md text-sm font-mono"
              placeholder="Escribe el contenido de la página. Puedes usar HTML básico."
            />
            <p className="text-xs text-stone-400 mt-1">
              Puedes usar HTML: &lt;p&gt;, &lt;h2&gt;, &lt;ul&gt;, &lt;strong&gt;, etc.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
              className="w-4 h-4"
            />
            <Label htmlFor="is_active" className="cursor-pointer">
              Página activa (visible para los visitantes)
            </Label>
          </div>

          <div className="flex gap-4 pt-4">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Guardando..." : "Guardar cambios"}
            </Button>
            <Link href="/admin/pages">
              <Button variant="outline">Cancelar</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
