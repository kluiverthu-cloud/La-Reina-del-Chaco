"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Upload, Trash2 } from "lucide-react";

interface PaymentConfig {
  id: string;
  method: string;
  is_active: boolean;
  qr_image_url: string | null;
  bank_name: string | null;
  account_holder: string | null;
  account_number: string | null;
  account_type: string | null;
  instructions: string | null;
}

const PAYMENT_METHODS = [
  { value: "QR", label: "Pago por QR" },
  { value: "TRANSFER", label: "Transferencia Bancaria" },
  { value: "CASH_ON_DELIVERY", label: "Contra Entrega" },
];

export default function AdminPaymentsPage() {
  const [configs, setConfigs] = useState<PaymentConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    fetchConfigs();
  }, []);

  async function fetchConfigs() {
    try {
      const res = await fetch("/api/v1/admin/payment-config");
      const data = await res.json();
      if (data.success) {
        setConfigs(data.data.items || []);
      }
    } catch (error) {
      console.error("Error fetching configs:", error);
    } finally {
      setLoading(false);
    }
  }

  async function saveConfig(config: PaymentConfig) {
    setSaving(config.id);
    try {
      const res = await fetch(`/api/v1/admin/payment-config/${config.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        fetchConfigs();
      }
    } catch (error) {
      console.error("Error saving config:", error);
    } finally {
      setSaving(null);
    }
  }

  async function createConfig(method: string) {
    try {
      const res = await fetch("/api/v1/admin/payment-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          is_active: false,
          instructions: "",
        }),
      });
      if (res.ok) {
        fetchConfigs();
      }
    } catch (error) {
      console.error("Error creating config:", error);
    }
  }

  function updateConfig(id: string, updates: Partial<PaymentConfig>) {
    setConfigs(
      configs.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }

  function getMethodLabel(method: string) {
    return PAYMENT_METHODS.find((m) => m.value === method)?.label || method;
  }

  function getMissingMethods() {
    const existing = configs.map((c) => c.method);
    return PAYMENT_METHODS.filter((m) => !existing.includes(m.value));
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
      <div className="mb-8">
        <h1 className="text-3xl font-serif text-stone-900">Métodos de Pago</h1>
        <p className="text-stone-500 mt-1">
          Configura los métodos de pago disponibles para tus clientes
        </p>
      </div>

      <div className="space-y-6">
        {configs.map((config) => (
          <Card key={config.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{getMethodLabel(config.method)}</CardTitle>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.is_active}
                  onChange={(e) =>
                    updateConfig(config.id, { is_active: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <span className="text-sm">Activo</span>
              </label>
            </CardHeader>
            <CardContent>
              {config.method === "QR" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label>Imagen del QR</Label>
                    <div className="mt-2">
                      {config.qr_image_url ? (
                        <div className="relative w-48 h-48 bg-stone-100 rounded">
                          <Image
                            src={config.qr_image_url}
                            alt="QR Code"
                            fill
                            className="object-contain rounded"
                          />
                          <button
                            onClick={() =>
                              updateConfig(config.id, { qr_image_url: null })
                            }
                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex items-center justify-center w-48 h-48 border-2 border-dashed border-stone-300 rounded cursor-pointer hover:border-primary">
                          <div className="text-center">
                            <Upload className="mx-auto text-stone-400" />
                            <span className="text-sm text-stone-500">
                              Subir QR
                            </span>
                          </div>
                          <input type="file" accept="image/*" className="hidden" />
                        </label>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Instrucciones</Label>
                    <textarea
                      value={config.instructions || ""}
                      onChange={(e) =>
                        updateConfig(config.id, { instructions: e.target.value })
                      }
                      rows={4}
                      className="w-full mt-2 px-3 py-2 border border-input rounded-md text-sm"
                      placeholder="Instrucciones para el pago con QR..."
                    />
                  </div>
                </div>
              )}

              {config.method === "TRANSFER" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Banco</Label>
                    <Input
                      value={config.bank_name || ""}
                      onChange={(e) =>
                        updateConfig(config.id, { bank_name: e.target.value })
                      }
                      placeholder="Ej: Banco Mercantil Santa Cruz"
                    />
                  </div>
                  <div>
                    <Label>Titular de la cuenta</Label>
                    <Input
                      value={config.account_holder || ""}
                      onChange={(e) =>
                        updateConfig(config.id, { account_holder: e.target.value })
                      }
                      placeholder="Nombre completo"
                    />
                  </div>
                  <div>
                    <Label>Número de cuenta</Label>
                    <Input
                      value={config.account_number || ""}
                      onChange={(e) =>
                        updateConfig(config.id, { account_number: e.target.value })
                      }
                      placeholder="Número de cuenta"
                    />
                  </div>
                  <div>
                    <Label>Tipo de cuenta</Label>
                    <Input
                      value={config.account_type || ""}
                      onChange={(e) =>
                        updateConfig(config.id, { account_type: e.target.value })
                      }
                      placeholder="Ej: Caja de Ahorro"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Instrucciones</Label>
                    <textarea
                      value={config.instructions || ""}
                      onChange={(e) =>
                        updateConfig(config.id, { instructions: e.target.value })
                      }
                      rows={3}
                      className="w-full mt-1 px-3 py-2 border border-input rounded-md text-sm"
                      placeholder="Instrucciones adicionales..."
                    />
                  </div>
                </div>
              )}

              {config.method === "CASH_ON_DELIVERY" && (
                <div>
                  <Label>Instrucciones</Label>
                  <textarea
                    value={config.instructions || ""}
                    onChange={(e) =>
                      updateConfig(config.id, { instructions: e.target.value })
                    }
                    rows={3}
                    className="w-full mt-1 px-3 py-2 border border-input rounded-md text-sm"
                    placeholder="Información sobre el pago contra entrega..."
                  />
                </div>
              )}

              <div className="mt-4">
                <Button
                  onClick={() => saveConfig(config)}
                  disabled={saving === config.id}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving === config.id ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {getMissingMethods().length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Agregar método de pago</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                {getMissingMethods().map((method) => (
                  <Button
                    key={method.value}
                    variant="outline"
                    onClick={() => createConfig(method.value)}
                  >
                    + {method.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
