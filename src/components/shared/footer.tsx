
import React from 'react';
import Link from 'next/link';
import { Crown, Instagram, Facebook, Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
    return (
        <footer className="relative bg-stone-900 text-white pt-24 pb-12 overflow-hidden">
            {/* Decorative pattern mask - more subtle for footer */}
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#F4F4F2] to-transparent opacity-100 z-0" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">

                    <div className="space-y-8">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="p-2 bg-primary rounded-lg">
                                <Crown className="h-6 w-6 text-white" />
                            </div>
                            <span className="font-serif text-2xl font-bold tracking-tight uppercase">
                                La Reina del Chaco
                            </span>
                        </Link>
                        <p className="text-stone-400 text-sm leading-relaxed max-w-xs font-light italic">
                            "Llevando la pureza del Chaco Boliviano a tu mesa, gota a gota."
                            Nuestra pasión es la apicultura artesanal y el respeto por la naturaleza.
                        </p>
                        <div className="flex gap-4">
                            <Link href="#" className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center hover:bg-primary transition-colors duration-300">
                                <Instagram className="w-5 h-5 text-stone-300" />
                            </Link>
                            <Link href="#" className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center hover:bg-primary transition-colors duration-300">
                                <Facebook className="w-5 h-5 text-stone-300" />
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-serif text-lg mb-8 text-primary uppercase tracking-[0.2em] font-bold">Explorar</h4>
                        <ul className="space-y-4 text-sm text-stone-400 font-medium">
                            <li><Link href="/products" className="hover:text-primary transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-stone-700 group-hover:bg-primary transition-colors" /> Todos los Productos</Link></li>
                            <li><Link href="/about" className="hover:text-primary transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-stone-700 group-hover:bg-primary transition-colors" /> Nuestra Historia</Link></li>
                            <li><Link href="/contact" className="hover:text-primary transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-stone-700 group-hover:bg-primary transition-colors" /> Soporte Real</Link></li>
                            <li><Link href="/faq" className="hover:text-primary transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-stone-700 group-hover:bg-primary transition-colors" /> Preguntas Frecuentes</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-serif text-lg mb-8 text-primary uppercase tracking-[0.2em] font-bold">Contacto</h4>
                        <ul className="space-y-6 text-sm text-stone-400 font-light">
                            <li className="flex items-start gap-4">
                                <MapPin className="w-5 h-5 text-primary shrink-0" />
                                <span>Chaco Boliviano, <br />Santa Cruz, Bolivia</span>
                            </li>
                            <li className="flex items-center gap-4">
                                <Phone className="w-5 h-5 text-primary shrink-0" />
                                <span>+591 7XX XXX XX</span>
                            </li>
                            <li className="flex items-center gap-4">
                                <Mail className="w-5 h-5 text-primary shrink-0" />
                                <span>info@lareinadelchaco.com</span>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-serif text-lg mb-8 text-primary uppercase tracking-[0.2em] font-bold">Boletín Real</h4>
                        <p className="text-stone-400 text-sm mb-6 font-light">
                            Únete a nuestra lista exclusiva para recibir noticias de las cosechas y ofertas especiales.
                        </p>
                        <div className="relative group">
                            <input
                                type="email"
                                placeholder="Tu correo electrónico"
                                className="w-full bg-stone-800/50 border-stone-700 border rounded-2xl px-6 py-4 outline-none text-white focus:border-primary transition-all pr-12 text-sm font-light"
                            />
                            <button className="absolute right-2 top-2 bottom-2 bg-primary text-white rounded-xl px-4 flex items-center justify-center hover:bg-stone-900 transition-colors shadow-lg">
                                <Mail className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="border-t border-stone-800 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-500">
                        &copy; {new Date().getFullYear()} La Reina del Chaco. Miel Pura de Exportación.
                    </div>
                    <div className="flex space-x-8 text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500">
                        <Link href="/privacy" className="hover:text-primary transition-colors">Privacidad</Link>
                        <Link href="/terms" className="hover:text-primary transition-colors">Términos</Link>
                    </div>
                </div>
            </div>

            {/* Bottom decoration */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
        </footer>
    );
}
