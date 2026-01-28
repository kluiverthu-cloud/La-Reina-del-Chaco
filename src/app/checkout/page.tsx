"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/store/use-cart";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, MapPin, Plus, X, Upload, QrCode } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Address {
    id: string;
    recipient_name: string;
    phone: string;
    city: string;
    address: string;
    reference?: string;
    is_default: boolean;
}

interface PaymentInfo {
    qr: {
        qr_image_url: string | null;
        instructions: string | null;
    } | null;
}

export default function CheckoutPage() {
    const router = useRouter();
    const { items, getSubtotal, clearCart } = useCart();
    const [loading, setLoading] = useState(true);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string>("");
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [placingOrder, setPlacingOrder] = useState(false);

    // QR Payment Modal State
    const [showQRModal, setShowQRModal] = useState(false);
    const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
    const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(null);
    const [uploadingProof, setUploadingProof] = useState(false);

    // New Address Form State
    const [newAddress, setNewAddress] = useState({
        recipient_name: "",
        phone: "",
        city: "",
        address: "",
        reference: "",
    });

    // 1. Sync Cart & Check Auth
    useEffect(() => {
        const initCheckout = async () => {
            try {
                if (items.length === 0) {
                    router.push("/cart");
                    return;
                }

                // Sync Cart
                const syncRes = await fetch("/api/v1/cart/sync", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ items: items.map(i => ({ variant_id: i.variant_id, quantity: i.quantity })) }),
                });

                if (syncRes.status === 401) {
                    router.push("/login?next=/checkout");
                    return;
                }

                if (!syncRes.ok) throw new Error("Failed to sync cart");

                // Fetch Addresses
                const addrRes = await fetch("/api/v1/addresses");
                if (!addrRes.ok) throw new Error("Failed to fetch addresses");

                const addrData = await addrRes.json();
                setAddresses(addrData.data.items);

                // Select default address if exists
                const defaultAddr = addrData.data.items.find((a: Address) => a.is_default);
                if (defaultAddr) setSelectedAddressId(defaultAddr.id);
                else if (addrData.data.items.length > 0) setSelectedAddressId(addrData.data.items[0].id);
                else setShowAddressForm(true);

                // Fetch Payment Info (QR)
                const paymentRes = await fetch("/api/v1/payments/info");
                if (paymentRes.ok) {
                    const paymentData = await paymentRes.json();
                    setPaymentInfo(paymentData.data);
                }

            } catch (error) {
                console.error("Checkout init error:", error);
            } finally {
                setLoading(false);
            }
        };

        initCheckout();
    }, [items, router]);

    const handleCreateAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("/api/v1/addresses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newAddress,
                    is_default: addresses.length === 0,
                    gps_latitude: 0,
                    gps_longitude: 0
                }),
            });

            if (!res.ok) throw new Error("Failed to create address");

            const data = await res.json();
            const createdAddr = data.data;

            setAddresses([createdAddr, ...addresses]);
            setSelectedAddressId(createdAddr.id);
            setShowAddressForm(false);
        } catch (error) {
            console.error("Create address error:", error);
            alert("Error al agregar direccion. Por favor verifica los datos.");
        } finally {
            setLoading(false);
        }
    };

    const handleOpenPaymentModal = () => {
        if (!selectedAddressId) {
            alert("Por favor selecciona una direccion de envio");
            return;
        }
        setShowQRModal(true);
    };

    const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingProof(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch("/api/v1/orders/payment-proof", {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                const data = await res.json();
                setPaymentProofUrl(data.data.url);
            } else {
                const errData = await res.json();
                alert(errData.message || "Error al subir el comprobante");
            }
        } catch (error) {
            console.error("Error uploading proof:", error);
            alert("Error al subir el comprobante");
        } finally {
            setUploadingProof(false);
        }
    };

    const handleConfirmPayment = async () => {
        if (!paymentProofUrl) {
            alert("Por favor sube el comprobante de pago");
            return;
        }

        setPlacingOrder(true);
        try {
            const res = await fetch("/api/v1/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    shipping_address_id: selectedAddressId,
                    payment_method: "QR",
                    payment_proof_url: paymentProofUrl,
                    customer_notes: "",
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || "Error al crear el pedido");
            }

            const data = await res.json();

            clearCart();
            router.push(`/orders/success?order=${data.data.order_number}`);

        } catch (error: any) {
            console.error("Place order error:", error);
            alert(`Error al crear el pedido: ${error.message}`);
        } finally {
            setPlacingOrder(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-8 md:py-16">
                <h1 className="font-serif text-3xl md:text-4xl text-stone-900 mb-8">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Details */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Address Section */}
                        <Card className="border-none shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-primary" /> Direccion de Envio
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {!showAddressForm && addresses.length > 0 ? (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {addresses.map((addr) => (
                                                <div
                                                    key={addr.id}
                                                    onClick={() => setSelectedAddressId(addr.id)}
                                                    className={`
                            cursor-pointer rounded-lg border p-4 transition-all
                            ${selectedAddressId === addr.id
                                                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                                                            : "border-stone-200 hover:border-primary/50"}
                          `}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <h4 className="font-medium text-stone-900">{addr.recipient_name}</h4>
                                                        {selectedAddressId === addr.id && <CheckCircle2 className="h-5 w-5 text-primary" />}
                                                    </div>
                                                    <p className="text-sm text-stone-600 mt-1">{addr.address}</p>
                                                    <p className="text-sm text-stone-600">{addr.city}</p>
                                                    <p className="text-sm text-stone-500 mt-2">{addr.phone}</p>
                                                </div>
                                            ))}
                                        </div>

                                        <Button
                                            variant="outline"
                                            onClick={() => setShowAddressForm(true)}
                                            className="mt-4"
                                        >
                                            <Plus className="mr-2 h-4 w-4" /> Agregar Nueva Direccion
                                        </Button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleCreateAddress} className="space-y-4 animate-in fade-in slide-in-from-top-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="recipient_name">Nombre del Destinatario</Label>
                                                <Input
                                                    id="recipient_name"
                                                    required
                                                    value={newAddress.recipient_name}
                                                    onChange={(e) => setNewAddress({ ...newAddress, recipient_name: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="phone">Numero de Telefono</Label>
                                                <Input
                                                    id="phone"
                                                    required
                                                    value={newAddress.phone}
                                                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="city">Ciudad</Label>
                                            <Input
                                                id="city"
                                                required
                                                value={newAddress.city}
                                                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="address">Direccion</Label>
                                            <Input
                                                id="address"
                                                required
                                                placeholder="Calle, numero, departamento..."
                                                value={newAddress.address}
                                                onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="reference">Referencia (Opcional)</Label>
                                            <Input
                                                id="reference"
                                                placeholder="Cerca del parque..."
                                                value={newAddress.reference}
                                                onChange={(e) => setNewAddress({ ...newAddress, reference: e.target.value })}
                                            />
                                        </div>

                                        <div className="flex gap-2 justify-end pt-2">
                                            {addresses.length > 0 && (
                                                <Button type="button" variant="ghost" onClick={() => setShowAddressForm(false)}>
                                                    Cancelar
                                                </Button>
                                            )}
                                            <Button type="submit">Guardar Direccion</Button>
                                        </div>
                                    </form>
                                )}
                            </CardContent>
                        </Card>

                        {/* Payment Section */}
                        <Card className="border-none shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <QrCode className="h-5 w-5 text-primary" /> Metodo de Pago
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-4 w-4 rounded-full border border-primary bg-primary" />
                                        <span className="font-medium text-stone-900">Pago por QR</span>
                                    </div>
                                    <span className="text-xs text-primary font-medium bg-primary/10 px-2 py-1 rounded">Transferencia</span>
                                </div>
                                <p className="text-xs text-stone-500 mt-2 px-1">
                                    Al hacer clic en &quot;Pagar&quot; se mostrara el codigo QR para realizar el pago.
                                </p>
                            </CardContent>
                        </Card>

                    </div>

                    {/* Right Column: Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-lg shadow-sm sticky top-24">
                            <h3 className="text-lg font-serif font-medium mb-4">Resumen del Pedido</h3>

                            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                {items.map(item => (
                                    <div key={item.variant_id} className="flex justify-between items-start text-sm">
                                        <span className="text-stone-600 flex-1 pr-2">
                                            {item.variant?.product_name || 'Producto'} ({item.variant?.name}) <span className="text-stone-400">x{item.quantity}</span>
                                        </span>
                                        <span className="font-medium text-stone-900">{formatPrice(item.subtotal)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-stone-100 pt-4 space-y-2">
                                <div className="flex justify-between text-stone-600">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(getSubtotal())}</span>
                                </div>
                                <div className="flex justify-between text-stone-600">
                                    <span>Envio</span>
                                    <span className="text-sm">A coordinar</span>
                                </div>
                                <div className="border-t border-stone-100 pt-3 flex justify-between font-bold text-lg text-stone-900">
                                    <span>Total</span>
                                    <span>{formatPrice(getSubtotal())}</span>
                                </div>
                            </div>

                            <Button
                                className="w-full mt-6 bg-primary hover:bg-primary/90 text-white h-12 text-lg"
                                onClick={handleOpenPaymentModal}
                                disabled={!selectedAddressId || items.length === 0}
                            >
                                Pagar
                            </Button>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            {/* QR Payment Modal */}
            {showQRModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-4 border-b">
                            <h2 className="text-xl font-serif font-medium">Realizar Pago</h2>
                            <button
                                onClick={() => setShowQRModal(false)}
                                className="p-1 hover:bg-stone-100 rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 space-y-6">
                            {/* QR Code */}
                            {paymentInfo?.qr?.qr_image_url ? (
                                <div className="text-center">
                                    <p className="text-sm text-stone-600 mb-4">
                                        Escanea el codigo QR con tu aplicacion bancaria
                                    </p>
                                    <div className="relative w-64 h-64 mx-auto bg-stone-100 rounded-lg">
                                        <Image
                                            src={paymentInfo.qr.qr_image_url}
                                            alt="Codigo QR de Pago"
                                            fill
                                            className="object-contain p-2 rounded-lg"
                                        />
                                    </div>
                                    {paymentInfo.qr.instructions && (
                                        <p className="text-sm text-stone-500 mt-4 whitespace-pre-line">
                                            {paymentInfo.qr.instructions}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <QrCode className="h-16 w-16 text-stone-300 mx-auto mb-4" />
                                    <p className="text-stone-500">
                                        No hay codigo QR configurado. Contacta al vendedor.
                                    </p>
                                </div>
                            )}

                            {/* Upload Proof */}
                            <div className="border-t pt-6">
                                <Label className="text-base font-medium">Subir Comprobante de Pago</Label>
                                <p className="text-sm text-stone-500 mt-1 mb-4">
                                    Una vez realizado el pago, sube una captura del comprobante
                                </p>

                                {paymentProofUrl ? (
                                    <div className="relative">
                                        <div className="relative w-full h-48 bg-stone-100 rounded-lg overflow-hidden">
                                            <Image
                                                src={paymentProofUrl}
                                                alt="Comprobante de pago"
                                                fill
                                                className="object-contain"
                                            />
                                        </div>
                                        <button
                                            onClick={() => setPaymentProofUrl(null)}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                        <p className="text-sm text-green-600 mt-2 flex items-center justify-center">
                                            <CheckCircle2 className="h-4 w-4 mr-1" />
                                            Comprobante subido correctamente
                                        </p>
                                    </div>
                                ) : (
                                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-stone-300 rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                                        {uploadingProof ? (
                                            <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                        ) : (
                                            <>
                                                <Upload className="h-8 w-8 text-stone-400" />
                                                <span className="text-sm text-stone-500 mt-2">
                                                    Haz clic para subir el comprobante
                                                </span>
                                                <span className="text-xs text-stone-400 mt-1">
                                                    JPG, PNG o WEBP (max 5MB)
                                                </span>
                                            </>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={handleUploadProof}
                                            disabled={uploadingProof}
                                        />
                                    </label>
                                )}
                            </div>

                            {/* Total */}
                            <div className="bg-stone-50 rounded-lg p-4">
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total a Pagar:</span>
                                    <span className="text-primary">{formatPrice(getSubtotal())}</span>
                                </div>
                            </div>

                            {/* Confirm Button */}
                            <Button
                                className="w-full h-12 text-lg bg-primary hover:bg-primary/90"
                                onClick={handleConfirmPayment}
                                disabled={!paymentProofUrl || placingOrder}
                            >
                                {placingOrder ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Procesando...
                                    </>
                                ) : (
                                    "Confirmar Pago"
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
