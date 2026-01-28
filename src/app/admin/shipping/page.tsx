"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit2, Save, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface ShippingRate {
  id: string;
  city: string;
  cost: number;
  estimated_days: string;
  notes: string | null;
  is_active: boolean;
}

export default function AdminShippingPage() {
  const [rates, setRates] = useState<ShippingRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [form, setForm] = useState({
    city: "",
    cost: 0,
    estimated_days: "",
    notes: "",
    is_active: true,
  });

  useEffect(() => {
    fetchRates();
  }, []);

  async function fetchRates() {
    try {
      const res = await fetch("/api/v1/admin/shipping-rates");
      const data = await res.json();
      if (data.success) {
        setRates(data.data.items || []);
      }
    } catch (error) {
      console.error("Error fetching rates:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    const url = editingId
      ? `/api/v1/admin/shipping-rates/${editingId}`
      : "/api/v1/admin/shipping-rates";
    const method = editingId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          cost: Math.round(form.cost * 100),
        }),
      });

      if (res.ok) {
        resetForm();
        fetchRates();
      }
    } catch (error) {
      console.error("Error saving rate:", error);
    }
  }

  async function deleteRate(id: string) {
    if (!confirm("¿Eliminar esta tarifa?")) return;

    try {
      const res = await fetch(`/api/v1/admin/shipping-rates/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchRates();
      }
    } catch (error) {
      console.error("Error deleting rate:", error);
    }
  }

  function startEdit(rate: ShippingRate) {
    setEditingId(rate.id);
    setForm({
      city: rate.city,
      cost: rate.cost / 100,
      estimated_days: rate.estimated_days,
      notes: rate.notes || "",
      is_active: rate.is_active,
    });
    setShowNew(true);
  }

  function resetForm() {
    setEditingId(null);
    setShowNew(false);
    setForm({
      city: "",
      cost: 0,
      estimated_days: "",
      notes: "",
      is_active: true,
    });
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
          <h1 className="text-3xl font-serif text-stone-900">Tarifas de Envío</h1>
          <p className="text-stone-500 mt-1">
            Configura las tarifas de envío por ciudad
          </p>
        </div>
        {!showNew && (
          <Button onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Tarifa
          </Button>
        )}
      </div>

      {showNew && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>
              {editingId ? "Editar tarifa" : "Nueva tarifa de envío"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label>Ciudad *</Label>
                <Input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Ej: Santa Cruz"
                />
              </div>
              <div>
                <Label>Costo (Bs.) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.cost}
                  onChange={(e) =>
                    setForm({ ...form, cost: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <Label>Tiempo estimado *</Label>
                <Input
                  value={form.estimated_days}
                  onChange={(e) =>
                    setForm({ ...form, estimated_days: e.target.value })
                  }
                  placeholder="Ej: 2-3 días"
                />
              </div>
              <div>
                <Label>Notas</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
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
              <div className="flex-1"></div>
              <Button variant="outline" onClick={resetForm}>
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Guardar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Tarifas configuradas ({rates.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {rates.length === 0 ? (
            <p className="text-center text-stone-500 py-8">
              No hay tarifas configuradas
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Ciudad
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Costo
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Tiempo
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Notas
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
                  {rates.map((rate) => (
                    <tr
                      key={rate.id}
                      className="border-b border-stone-100 hover:bg-stone-50"
                    >
                      <td className="py-3 px-4 font-medium">{rate.city}</td>
                      <td className="py-3 px-4">{formatPrice(rate.cost)}</td>
                      <td className="py-3 px-4">{rate.estimated_days}</td>
                      <td className="py-3 px-4 text-sm text-stone-500">
                        {rate.notes || "-"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                            rate.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {rate.is_active ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => startEdit(rate)}
                            className="p-2 text-stone-400 hover:text-blue-600"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => deleteRate(rate.id)}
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
