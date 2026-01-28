import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight } from "lucide-react";

interface PageProps {
    searchParams: Promise<{
        order?: string;
    }>;
}

export default async function OrderSuccessPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const orderNumber = params.order || "---";

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
            <Navbar />

            <main className="flex-1 flex items-center justify-center p-4 py-20">
                <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-sm text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="h-10 w-10 text-green-600" />
                    </div>

                    <h1 className="font-serif text-3xl text-stone-900 mb-2">Order Confirmed!</h1>
                    <p className="text-stone-500 mb-6">
                        Thank you for choosing Honey Market. Your order has been received.
                    </p>

                    <div className="bg-stone-50 p-4 rounded-md mb-8">
                        <p className="text-sm text-stone-500 uppercase tracking-wide">Order Number</p>
                        <p className="text-2xl font-medium text-stone-900 font-mono mt-1">#{orderNumber}</p>
                    </div>

                    <p className="text-sm text-stone-500 mb-8">
                        We will send you an email confirmation shortly with the details of your order and tracking information.
                    </p>

                    <div className="space-y-3">
                        <Link href="/orders">
                            <Button variant="outline" className="w-full">
                                View My Orders
                            </Button>
                        </Link>
                        <Link href="/products">
                            <Button className="w-full bg-primary hover:bg-primary/90 text-white">
                                Continue Shopping <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
