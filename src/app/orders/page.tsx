import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Package, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default async function OrdersPage() {
    const user = await getAuthUser();
    if (!user) {
        redirect("/login");
    }

    const orders = await prisma.order.findMany({
        where: { user_id: user.id },
        include: { items: true },
        orderBy: { created_at: "desc" },
    });

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-8 md:py-16">
                <h1 className="font-serif text-3xl md:text-4xl text-stone-900 mb-8">My Orders</h1>

                <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-8">
                    {/* Sidebar Navigation */}
                    <aside className="space-y-2">
                        <Link href="/account">
                            <div className="px-4 py-2 hover:bg-stone-100 rounded-md text-stone-600">Profile</div>
                        </Link>
                        <Link href="/orders">
                            <div className="px-4 py-2 bg-white font-medium shadow-sm rounded-md text-primary border-l-4 border-primary">Orders</div>
                        </Link>
                        <Link href="/addresses">
                            <div className="px-4 py-2 hover:bg-stone-100 rounded-md text-stone-600">Addresses</div>
                        </Link>
                    </aside>

                    {/* Orders List */}
                    <div className="space-y-4">
                        {orders.length === 0 ? (
                            <div className="bg-white p-12 text-center rounded-lg shadow-sm">
                                <Package className="h-12 w-12 text-stone-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-stone-900">No orders yet</h3>
                                <p className="text-stone-500 mb-6">Start discovering our premium honey selection.</p>
                                <Link href="/products">
                                    <Button>Shop Now</Button>
                                </Link>
                            </div>
                        ) : (
                            orders.map(order => (
                                <div key={order.id} className="bg-white rounded-lg p-6 shadow-sm border border-stone-100">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 border-b border-stone-100 pb-4">
                                        <div>
                                            <span className="text-xs text-stone-500 uppercase tracking-wide">Order Number</span>
                                            <p className="font-medium text-stone-900">#{order.order_number}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-stone-500 uppercase tracking-wide">Date</span>
                                            <p className="text-stone-900">{new Date(order.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-stone-500 uppercase tracking-wide">Total</span>
                                            <p className="font-medium text-primary">{formatPrice(order.total)}</p>
                                        </div>
                                        <div className="px-3 py-1 bg-stone-100 rounded-full text-xs font-medium text-stone-600 self-start md:self-auto">
                                            {order.status}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        {order.items.map(item => (
                                            <div key={item.id} className="flex justify-between text-sm">
                                                <span className="text-stone-600">{item.product_name} ({item.variant_name}) x{item.quantity}</span>
                                                <span className="text-stone-900">{formatPrice(item.subtotal)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-stone-50 flex justify-end">
                                        {/* Details Link can be added later /orders/[id] */}
                                        <Button variant="ghost" size="sm" className="text-stone-500">
                                            Details <ChevronRight className="ml-1 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
