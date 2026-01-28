import React from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { OrderStatus } from "@/types";
import { CheckCircle2, Circle, Truck, Package, Clock } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

interface PageProps {
    params: Promise<{
        orderNumber: string;
    }>;
}

export default async function OrderTrackingPage({ params }: PageProps) {
    const { orderNumber } = await params;
    const user = await getAuthUser();

    // For security, checking if the user owns the order, OR if it's a guest order allowing viewing via specific link mechanism (simplified here to user check)
    if (!user) {
        redirect(`/login?next=/orders/track/${orderNumber}`);
    }

    const order = await prisma.order.findUnique({
        where: { order_number: orderNumber }, // Using unique constraint on order_number
        include: { items: true },
    });

    if (!order) {
        return notFound();
    }

    // Security check: simple ownership check
    if (order.user_id !== user.id && user.role !== 'ADMIN') {
        return notFound();
    }

    // Progress Logic
    const steps = [
        { status: OrderStatus.PENDING, label: "Order Placed", icon: Clock },
        { status: OrderStatus.PAID, label: "Processing", icon: Package }, // Simplified mapping
        { status: OrderStatus.SHIPPED, label: "Shipped", icon: Truck },
        { status: OrderStatus.COMPLETED, label: "Delivered", icon: CheckCircle2 },
    ];

    const currentStepIndex = steps.findIndex(s => s.status === order.status) !== -1
        ? steps.findIndex(s => s.status === order.status)
        : (order.status === OrderStatus.AWAITING_PAYMENT ? 0 : 0); // Default/fallback

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-8 md:py-16">
                <div className="max-w-3xl mx-auto">
                    <h1 className="font-serif text-3xl text-stone-900 mb-2">Order Tracking</h1>
                    <p className="text-stone-500 mb-8">Order #{order.order_number}</p>

                    {/* Progress Bar */}
                    <div className="bg-white p-8 rounded-lg shadow-sm mb-8">
                        <div className="relative flex justify-between">
                            {/* Connecting Line */}
                            <div className="absolute top-5 left-0 right-0 h-1 bg-stone-100 -z-0 mx-8" />
                            <div
                                className="absolute top-5 left-0 h-1 bg-primary -z-0 mx-8 transition-all duration-500"
                                style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                            />

                            {steps.map((step, index) => {
                                const Icon = step.icon;
                                const isCompleted = index <= currentStepIndex;
                                const isCurrent = index === currentStepIndex;

                                return (
                                    <div key={step.status} className="relative z-10 flex flex-col items-center">
                                        <div className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                                            isCompleted ? "bg-primary border-primary text-white" : "bg-white border-stone-200 text-stone-300",
                                            isCurrent && "ring-4 ring-primary/20"
                                        )}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <span className={cn(
                                            "mt-3 text-sm font-medium",
                                            isCompleted ? "text-stone-900" : "text-stone-400"
                                        )}>
                                            {step.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Order Details */}
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-stone-100">
                            <h3 className="font-medium text-stone-900">Order Details</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            {order.items.map(item => (
                                <div key={item.id} className="flex justify-between py-2">
                                    <div className="flex gap-4">
                                        <div className="w-16 h-16 bg-stone-100 rounded-md overflow-hidden relative">
                                            {/* Image placeholder */}
                                        </div>
                                        <div>
                                            <p className="font-medium text-stone-900">{item.product_name}</p>
                                            <p className="text-sm text-stone-500">{item.variant_name} x {item.quantity}</p>
                                        </div>
                                    </div>
                                    <p className="font-medium text-stone-900">{formatPrice(item.subtotal)}</p>
                                </div>
                            ))}

                            <div className="border-t border-stone-100 pt-4 mt-4">
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total</span>
                                    <span>{formatPrice(order.total)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
