import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { CartSidebar } from "@/components/cart/cart-sheet";
import { Toaster } from "sonner";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Reina del Chaco | Miel Pura del Chaco Boliviano",
  description: "Descubre la pureza y tradición de la mejor miel natural de Bolivia. Calidad seleccionada directamente desde el corazón del Chaco.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${inter.variable} antialiased`}
      >
        <CartSidebar />
        <Toaster position="top-center" richColors />
        {children}
      </body>
    </html>
  );
}
