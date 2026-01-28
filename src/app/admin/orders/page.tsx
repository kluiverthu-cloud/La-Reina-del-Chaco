"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Truck } from "lucide-react";

const ORDER_STATUSES = [
  { value: "", label: "Todos" },
  { value: "PENDING", label: "Pendiente" },
  { value: "AWAITING_PAYMENT", label: "Esperando pago" },
  { value: "PAID", label: "Pagado" },
  { value: "SHIPPED", label: "Enviado" },
  { value: "COMPLETED", label: "Completado" },
  { value: "CANCELLED", label: "Cancelado" },
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-700",
  PAID: "bg-green-100 text-green-700",
  SHIPPED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendiente",
  AWAITING_PAYMENT: "Esperando pago",
  PAID: "Pagado",
  SHIPPED: "Enviado",
  COMPLETED: "Completado",
  CANCELLED: "Cancelado",
};

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
  user?: { email: string } | null;
  guest_email?: string | null;
  items: any[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  async function fetchOrders() {
    try {
      const url = statusFilter
        ? `/api/v1/admin/orders?status=${statusFilter}`
        : "/api/v1/admin/orders";
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && data.data) {
        setOrders(data.data.items || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleShip(e: React.MouseEvent, orderId: string) {
    e.stopPropagation();
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "SHIPPED" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("¡Pedido marcado como enviado!");
        fetchOrders();
      } else {
        toast.error(data.error?.message || "Error al actualizar");
      }
    } catch (error) {
      toast.error("Error de conexión");
    } finally {
      setUpdatingId(null);
    }
  }

  function getCustomerEmail(order: Order) {
    return order.user?.email || order.guest_email || "Sin email";
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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
          <h1 className="text-3xl font-serif text-stone-900">Pedidos</h1>
          <p className="text-stone-500 mt-1">Gestiona los pedidos de tus clientes</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Todos los pedidos ({orders.length})</CardTitle>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 border border-input rounded-md text-sm"
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-center text-stone-500 py-8">No hay pedidos</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Pedido
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Cliente
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Fecha
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-stone-500">
                      Total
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
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-stone-100 hover:bg-stone-50 cursor-pointer"
                    >
                      <td className="py-3 px-4">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {order.order_number}
                        </Link>
                        <p className="text-xs text-stone-400">
                          {order.items?.length || 0} productos
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-stone-600">
                          {getCustomerEmail(order)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-stone-600">
                          {formatDate(order.created_at)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium">
                          {formatPrice(order.total)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${STATUS_COLORS[order.status] || "bg-stone-100"
                            }`}
                        >
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {order.status === "PAID" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="bg-primary/10 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all shadow-sm h-8"
                            onClick={(e) => handleShip(e, order.id)}
                            disabled={updatingId === order.id}
                          >
                            {updatingId === order.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <>
                                <Truck className="w-3 h-3 mr-1.5" />
                                Confirmar Envío
                              </>
                            )}
                          </Button>
                        )}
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
