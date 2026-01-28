import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingBag, Users, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

async function getDashboardStats() {
    const totalOrders = await prisma.order.count();
    const totalUsers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const totalProducts = await prisma.product.count({ where: { is_active: true } });

    // Simple revenue calc
    const orders = await prisma.order.findMany({
        where: { status: { not: 'CANCELLED' } },
        select: { total: true }
    });
    const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);

    return { totalOrders, totalUsers, totalProducts, totalRevenue };
}

export default async function AdminDashboard() {
    const stats = await getDashboardStats();

    return (
        <div className="p-8">
            <h1 className="text-3xl font-serif text-stone-900 mb-8">Dashboard Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard
                    title="Total Revenue"
                    value={formatPrice(stats.totalRevenue)}
                    icon={<TrendingUp className="h-4 w-4 text-green-600" />}
                    description="All time revenue"
                />
                <StatsCard
                    title="Orders"
                    value={stats.totalOrders.toString()}
                    icon={<ShoppingBag className="h-4 w-4 text-blue-600" />}
                    description="Total orders placed"
                />
                <StatsCard
                    title="Customers"
                    value={stats.totalUsers.toString()}
                    icon={<Users className="h-4 w-4 text-orange-600" />}
                    description="Registered users"
                />
                <StatsCard
                    title="Active Products"
                    value={stats.totalProducts.toString()}
                    icon={<Package className="h-4 w-4 text-purple-600" />}
                    description="Products in store"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm text-stone-500 text-center py-8">
                            No recent orders to display.
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function StatsCard({ title, value, icon, description }: { title: string, value: string, icon: React.ReactNode, description: string }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-stone-500">
                    {title}
                </CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-stone-900">{value}</div>
                <p className="text-xs text-stone-400 mt-1">{description}</p>
            </CardContent>
        </Card>
    )
}
