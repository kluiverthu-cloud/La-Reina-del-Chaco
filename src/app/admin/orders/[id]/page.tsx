"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save, CheckCircle, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

const ORDER_STATUSES = [
  { value: "PENDING", label: "Pendiente" },
  { value: "AWAITING_PAYMENT", label: "Esperando pago" },
  { value: "PAID", label: "Pagado" },
  { value: "SHIPPED", label: "Enviado" },
  { value: "COMPLETED", label: "Completado" },
  { value: "CANCELLED", label: "Cancelado" },
];

interface OrderItem {
  id: string;
  product_name: string;
  variant_name: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  payment_method: string;
  payment_proof_url: string | null;
  payment_verified_at: string | null;
  customer_notes: string | null;
  admin_notes: string | null;
  shipping_address: {
    recipient_name: string;
    phone: string;
    city: string;
    address: string;
    reference?: string;
  };
  created_at: string;
  user?: { email: string } | null;
  guest_email?: string | null;
  guest_phone?: string | null;
  items: OrderItem[];
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [status, setStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  useEffect(() => {
    fetchOrder();
  }, [id]);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}`);
      const data = await res.json();
      if (data.success) {
        setOrder(data.data);
        setStatus(data.data.status);
        setAdminNotes(data.data.admin_notes || "");
      }
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, admin_notes: adminNotes }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Cambios guardados correctamente");
        fetchOrder();
      } else {
        toast.error(data.error?.message || "Error al guardar los cambios");
      }
    } catch (error) {
      toast.error("Error de conexión al intentar guardar");
      console.error("Error updating order:", error);
    } finally {
      setSaving(false);
    }
  }

  async function verifyPayment() {
    setVerifying(true);
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}/verify-payment`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("¡Pago verificado con éxito!");
        fetchOrder();
      } else {
        toast.error(data.error?.message || "Error al verificar el pago");
      }
    } catch (error) {
      toast.error("Error de conexión al verificar el pago");
      console.error("Error verifying payment:", error);
    } finally {
      setVerifying(false);
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "long",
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

  if (!order) {
    return (
      <div className="p-8">
        <p className="text-red-600">Pedido no encontrado</p>
        <Link href="/admin/orders">
          <Button className="mt-4">Volver a pedidos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link
          href="/admin/orders"
          className="inline-flex items-center text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver a pedidos
        </Link>
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-serif text-stone-900">
            Pedido {order.order_number}
          </h1>
        </div>
        <p className="text-stone-500 mt-1">{formatDate(order.created_at)}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Productos ({order.items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-3 bg-stone-50 rounded-lg"
                  >
                    <div className="w-16 h-16 relative rounded overflow-hidden bg-stone-200">
                      {item.product_image && (
                        <Image
                          src={item.product_image}
                          alt={item.product_name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-stone-500">{item.variant_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(item.subtotal)}</p>
                      <p className="text-sm text-stone-500">
                        {item.quantity} x {formatPrice(item.unit_price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t mt-4 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Envío</span>
                  <span>{formatPrice(order.shipping_cost)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Proof */}
          {order.payment_proof_url && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Comprobante de pago</CardTitle>
                {order.payment_verified_at ? (
                  <span className="text-sm text-green-600 flex items-center gap-1 font-bold">
                    <CheckCircle size={16} />
                    Verificado
                  </span>
                ) : (
                  <Button
                    size="sm"
                    onClick={verifyPayment}
                    disabled={verifying}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {verifying ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Verificando...
                      </>
                    ) : (
                      "Verificar pago"
                    )}
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <a
                  href={order.payment_proof_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block relative aspect-[3/4] md:aspect-video bg-stone-100 rounded overflow-hidden cursor-zoom-in border-2 border-dashed border-stone-200 hover:border-primary transition-colors"
                >
                  <Image
                    src={order.payment_proof_url}
                    alt="Comprobante de pago"
                    fill
                    className="object-contain"
                    unoptimized
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/5 transition-opacity">
                    <span className="bg-white px-4 py-2 rounded-full text-xs font-bold shadow-lg text-primary">Click para ver en grande</span>
                  </div>
                </a>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Status & Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Estado del pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Estado</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full mt-1 h-10 px-3 border border-input rounded-md text-sm cursor-pointer hover:border-primary transition-colors"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Notas del admin</label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="Notas internas..."
                />
              </div>

              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Guardar cambios
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-stone-500">Email:</span>{" "}
                <span className="font-medium">{order.user?.email || order.guest_email || "N/A"}</span>
              </p>
              <p>
                <span className="text-stone-500">Teléfono:</span>{" "}
                <span className="font-medium">{order.guest_phone || "N/A"}</span>
              </p>
              <p>
                <span className="text-stone-500">Método de pago:</span>{" "}
                <span className="font-medium">{order.payment_method}</span>
              </p>
              {order.customer_notes && (
                <div className="mt-4 p-3 bg-stone-50 rounded">
                  <p className="text-stone-500 text-xs mb-1 font-bold">Notas del cliente:</p>
                  <p className="italic text-stone-700">"{order.customer_notes}"</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle>Dirección de envío</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm bg-stone-50/50 p-4">
              <p className="font-bold text-base text-stone-900">{order.shipping_address.recipient_name}</p>
              <p className="flex items-center gap-2"><span className="text-stone-500">Telf:</span> {order.shipping_address.phone}</p>
              <p className="flex items-start gap-2 pt-2 border-t mt-2"><span className="text-stone-500">Dir:</span> {order.shipping_address.address}</p>
              <p className="flex items-center gap-2"><span className="text-stone-500">Ciudad:</span> {order.shipping_address.city}</p>
              {order.shipping_address.reference && (
                <p className="mt-2 p-2 bg-white rounded border border-stone-200 text-xs text-stone-600 italic">
                  Ref: {order.shipping_address.reference}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
