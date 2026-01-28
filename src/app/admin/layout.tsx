import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthUser } from "@/lib/auth";
import { UserRole } from "@/types";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    QrCode,
    FileText,
    MessageSquare,
    LogOut,
    Home,
} from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/logout-button";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getAuthUser();

    if (!user || user.role !== UserRole.ADMIN) {
        redirect("/");
    }

    return (
        <div className="flex h-screen bg-stone-100">
            {/* Admin Sidebar */}
            <aside className="w-64 bg-[#1A1A1A] text-white flex flex-col">
                <div className="p-6 border-b border-white/10">
                    <h1 className="text-xl font-serif font-bold tracking-wider text-primary">
                        HONEY ADMIN
                    </h1>
                    <p className="text-xs text-stone-400 mt-1">Panel de Vendedor</p>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    <p className="px-3 text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">
                        Principal
                    </p>
                    <AdminLink href="/admin" icon={<LayoutDashboard size={18} />} label="Dashboard" />
                    <AdminLink href="/admin/products" icon={<Package size={18} />} label="Productos" />
                    <AdminLink href="/admin/orders" icon={<ShoppingCart size={18} />} label="Pedidos" />

                    <p className="px-3 text-xs font-semibold text-stone-500 uppercase tracking-wider mt-6 mb-2">
                        Configuraci&oacute;n
                    </p>
                    <AdminLink href="/admin/qr" icon={<QrCode size={18} />} label="C&oacute;digo QR de Pago" />

                    <p className="px-3 text-xs font-semibold text-stone-500 uppercase tracking-wider mt-6 mb-2">
                        Contenido
                    </p>
                    <AdminLink href="/admin/pages" icon={<FileText size={18} />} label="P&aacute;ginas" />
                    <AdminLink href="/admin/messages" icon={<MessageSquare size={18} />} label="Mensajes" />
                </nav>

                <div className="p-4 border-t border-white/10 space-y-3">
                    <Link
                        href="/"
                        className="flex items-center gap-2 px-3 py-2 text-sm text-stone-400 hover:text-white transition-colors"
                    >
                        <Home size={16} />
                        Ver tienda
                    </Link>
                    <div className="flex items-center gap-3 px-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">
                            {user.email.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-sm flex-1 min-w-0">
                            <p className="font-medium truncate">{user.email}</p>
                            <p className="text-xs text-stone-400">Administrador</p>
                        </div>
                    </div>

                    <AdminLogoutButton />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    );
}

function AdminLink({
    href,
    icon,
    label,
}: {
    href: string;
    icon: React.ReactNode;
    label: string;
}) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-stone-300 hover:bg-white/10 hover:text-white transition-colors"
        >
            {icon}
            <span>{label}</span>
        </Link>
    );
}
