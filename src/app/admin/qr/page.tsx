"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Trash2, Loader2, CheckCircle2 } from "lucide-react";

interface QRConfig {
  id: string;
  qr_image_url: string | null;
  instructions: string | null;
}

export default function AdminQRPage() {
  const [config, setConfig] = useState<QRConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  async function fetchConfig() {
    try {
      const res = await fetch("/api/v1/admin/payment-config");
      const data = await res.json();
      if (data.success) {
        // Find QR config or create one
        const qrConfig = data.data.items?.find((c: any) => c.method === "QR");
        if (qrConfig) {
          setConfig(qrConfig);
          setInstructions(qrConfig.instructions || "");
        } else {
          // Create QR config if it doesn't exist
          await createQRConfig();
        }
      }
    } catch (error) {
      console.error("Error fetching config:", error);
    } finally {
      setLoading(false);
    }
  }

  async function createQRConfig() {
    try {
      const res = await fetch("/api/v1/admin/payment-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: "QR",
          is_active: true,
          instructions: "",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.data);
      }
    } catch (error) {
      console.error("Error creating QR config:", error);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !config) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/v1/admin/payment-config/${config.id}/qr-image`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setConfig({ ...config, qr_image_url: data.data.qr_image_url });
      } else {
        const errData = await res.json();
        alert(errData.message || "Error al subir la imagen");
      }
    } catch (error) {
      console.error("Error uploading QR:", error);
      alert("Error al subir la imagen");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteQR() {
    if (!config) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/payment-config/${config.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qr_image_url: null }),
      });
      if (res.ok) {
        setConfig({ ...config, qr_image_url: null });
      }
    } catch (error) {
      console.error("Error deleting QR:", error);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveInstructions() {
    if (!config) return;

    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch(`/api/v1/admin/payment-config/${config.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instructions, is_active: true }),
      });
      if (res.ok) {
        setConfig({ ...config, instructions });
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Error saving instructions:", error);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif text-stone-900">Codigo QR de Pago</h1>
        <p className="text-stone-500 mt-1">
          Sube el codigo QR que se mostrara a los clientes al momento de pagar
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Imagen del QR</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* QR Image Upload */}
          <div>
            {config?.qr_image_url ? (
              <div className="relative w-64 h-64 bg-stone-100 rounded-lg border border-stone-200 mx-auto">
                <Image
                  src={config.qr_image_url}
                  alt="Codigo QR de Pago"
                  fill
                  className="object-contain rounded-lg p-2"
                />
                <button
                  onClick={handleDeleteQR}
                  disabled={saving}
                  className="absolute -top-2 -right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-md"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-64 h-64 border-2 border-dashed border-stone-300 rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all mx-auto">
                <div className="text-center p-4">
                  {uploading ? (
                    <Loader2 className="mx-auto h-10 w-10 text-primary animate-spin" />
                  ) : (
                    <>
                      <Upload className="mx-auto h-10 w-10 text-stone-400" />
                      <span className="text-sm text-stone-500 mt-2 block">
                        Haz clic para subir el QR
                      </span>
                      <span className="text-xs text-stone-400 mt-1 block">
                        JPG, PNG o WEBP (max 2MB)
                      </span>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
            )}
          </div>

          {/* Instructions */}
          <div className="space-y-2">
            <Label htmlFor="instructions">Instrucciones para el cliente (opcional)</Label>
            <textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-stone-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="Ej: Escanea el codigo QR con tu aplicacion bancaria y realiza el pago. Una vez completado, sube el comprobante."
            />
          </div>

          {/* Save Button */}
          <div className="flex items-center gap-3">
            <Button
              onClick={handleSaveInstructions}
              disabled={saving}
              className="bg-primary hover:bg-primary/90"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar Cambios"
              )}
            </Button>
            {saveSuccess && (
              <span className="flex items-center text-green-600 text-sm">
                <CheckCircle2 className="mr-1 h-4 w-4" />
                Guardado correctamente
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
