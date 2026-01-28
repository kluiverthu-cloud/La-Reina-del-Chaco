import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { User, Mail, Shield } from "lucide-react";

export default async function AccountPage() {
    const authUser = await getAuthUser();
    if (!authUser) {
        redirect("/login");
    }

    const user = await prisma.user.findUnique({
        where: { id: authUser.id },
        include: { profile: true },
    });

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-8 md:py-16">
                <h1 className="font-serif text-3xl md:text-4xl text-stone-900 mb-8">My Account</h1>

                <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-8">
                    {/* Sidebar Navigation */}
                    <aside className="space-y-2">
                        <Link href="/account">
                            <div className="px-4 py-2 bg-white font-medium shadow-sm rounded-md text-primary border-l-4 border-primary">Profile</div>
                        </Link>
                        <Link href="/orders">
                            <div className="px-4 py-2 hover:bg-stone-100 rounded-md text-stone-600">Orders</div>
                        </Link>
                        <Link href="/addresses">
                            <div className="px-4 py-2 hover:bg-stone-100 rounded-md text-stone-600">Addresses</div>
                        </Link>
                    </aside>

                    {/* Profile Details */}
                    <div className="bg-white rounded-lg p-8 shadow-sm">
                        <h2 className="text-xl font-serif text-stone-900 mb-6">Personal Information</h2>

                        <div className="space-y-6">
                            <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                                    <User className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-stone-500">Full Name</p>
                                    <p className="font-medium text-stone-900">
                                        {user.profile?.first_name} {user.profile?.last_name || ""}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                                    <Mail className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-stone-500">Email Address</p>
                                    <p className="font-medium text-stone-900">{user.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                                    <Shield className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-stone-500">Account Type</p>
                                    <p className="font-medium text-stone-900 capitalize">{user.role.toLowerCase()}</p>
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
