"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setStatus("success");
        setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      } else {
        const data = await res.json();
        setStatus("error");
        setErrorMsg(data.error?.message || "Error al enviar mensaje");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Error de conexión");
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F4F2]">
      <Navbar />

      {/* Hero Header */}
      <section className="pt-40 pb-20 relative overflow-hidden bg-stone-900 text-white">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cpath fill='%23C4A53E' d='M28 66L0 50L0 16L28 0L56 16L56 50L28 66Z'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 70px'
        }} />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-1 rounded-full border border-primary/30 bg-primary/10">
            <Send className="w-3 h-3 text-primary" />
            <span className="text-[10px] tracking-[0.3em] uppercase font-bold text-primary">Atención Personalizada</span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Estamos para <span className="text-primary italic">escucharte</span>
          </h1>
          <p className="text-stone-400 max-w-2xl mx-auto text-lg leading-relaxed font-light">
            ¿Tienes alguna consulta sobre nuestra miel pura o deseas realizar un pedido especial?
            Nuestro equipo de expertos te responderá con la dedicación que mereces.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 -mt-10 relative z-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* Contact Form Card */}
              <div className="lg:col-span-7 bg-white p-8 md:p-12 honeycomb-border shadow-2xl">
                <div className="mb-10">
                  <h2 className="font-serif text-3xl text-stone-900 font-bold mb-2">Envíanos un mensaje</h2>
                  <div className="w-20 h-1 bg-primary rounded-full" />
                </div>

                {status === "success" ? (
                  <div className="bg-primary/5 border-2 border-dashed border-primary/30 rounded-2xl p-10 text-center animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
                      <Send className="text-white w-10 h-10" />
                    </div>
                    <h3 className="font-serif text-2xl text-stone-900 font-bold mb-3">
                      ¡Recibido con Dulzura!
                    </h3>
                    <p className="text-stone-600 mb-8 max-w-sm mx-auto">
                      Tu mensaje ha sido enviado correctamente. Pronto nos pondremos en contacto contigo.
                    </p>
                    <button
                      className="rounded-full px-8 py-3 border-2 border-primary text-primary hover:bg-primary hover:text-white font-bold transition-all"
                      onClick={() => setStatus("idle")}
                    >
                      Enviar otro mensaje
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-8">
                    {errorMsg && (
                      <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded shadow-sm text-sm">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <Label htmlFor="name" className="text-xs uppercase tracking-widest font-bold text-stone-500 ml-1">Nombre Completo *</Label>
                        <Input
                          id="name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          required
                          className="h-14 bg-stone-50 border-stone-200 focus:bg-white focus:border-primary focus:ring-0 rounded-xl transition-all shadow-inner"
                          placeholder="Tu nombre"
                        />
                      </div>
                      <div className="space-y-3">
                        <Label htmlFor="email" className="text-xs uppercase tracking-widest font-bold text-stone-500 ml-1">Correo Electrónico *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          required
                          className="h-14 bg-stone-50 border-stone-200 focus:bg-white focus:border-primary focus:ring-0 rounded-xl transition-all shadow-inner"
                          placeholder="tu@email.com"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <Label htmlFor="phone" className="text-xs uppercase tracking-widest font-bold text-stone-500 ml-1">Teléfono Móvil</Label>
                        <Input
                          id="phone"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="h-14 bg-stone-50 border-stone-200 focus:bg-white focus:border-primary focus:ring-0 rounded-xl transition-all shadow-inner"
                          placeholder="+591 ..."
                        />
                      </div>
                      <div className="space-y-3">
                        <Label htmlFor="subject" className="text-xs uppercase tracking-widest font-bold text-stone-500 ml-1">Asunto de consulta</Label>
                        <Input
                          id="subject"
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          className="h-14 bg-stone-50 border-stone-200 focus:bg-white focus:border-primary focus:ring-0 rounded-xl transition-all shadow-inner"
                          placeholder="Pedido al por mayor, dudas, etc."
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="message" className="text-xs uppercase tracking-widest font-bold text-stone-500 ml-1">Tu Mensaje *</Label>
                      <textarea
                        id="message"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        required
                        rows={6}
                        className="w-full px-4 py-4 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-none focus:border-primary focus:bg-white transition-all shadow-inner resize-none"
                        placeholder="Escribe aquí con libertad tus inquietudes..."
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full h-16 rounded-full bg-primary hover:bg-stone-900 text-white text-lg font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-95 group"
                    >
                      {status === "loading" ? "Procesando..." : (
                        <span className="flex items-center justify-center gap-2">
                          Enviar Mensaje
                          <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </span>
                      )}
                    </Button>
                  </form>
                )}
              </div>

              {/* Sidebar Info */}
              <div className="lg:col-span-5 space-y-6">

                <div className="bg-stone-900 text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl -mr-10 -mt-10 group-hover:bg-primary/40 transition-colors" />

                  <h2 className="font-serif text-3xl font-bold mb-8">Canales Directos</h2>

                  <div className="space-y-8">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3 group-hover:rotate-0 transition-transform">
                        <Mail className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-primary font-black mb-1">Escríbenos</p>
                        <p className="text-lg font-medium break-all underline decoration-primary/50 underline-offset-4">info@lareinadelchaco.com</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform">
                        <Phone className="text-primary" size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-primary font-black mb-1">Llámanos</p>
                        <p className="text-xl font-bold tracking-tight">+591 70000000</p>
                        <p className="text-xs text-stone-400">Atención de 08:00 a 18:00</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center shadow-lg border border-primary/30 transform -rotate-2 group-hover:rotate-0 transition-transform">
                        <MapPin className="text-primary" size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-primary font-black mb-1">Visítanos</p>
                        <p className="text-lg font-medium">Santa Cruz de la Sierra</p>
                        <p className="text-xs text-stone-400">Bolivia, Corazón de Sudamérica</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 honeycomb-border bg-white text-center shadow-lg border-primary/30">
                  <h3 className="font-serif text-xl font-bold text-stone-900 mb-3">
                    Socios Estratégicos
                  </h3>
                  <p className="text-stone-600 text-sm leading-relaxed">
                    Si eres distribuidor o posees una tienda gourmet, consulta por nuestro <span className="font-bold text-primary italic underline underline-offset-2">Programa de Embajadores</span> para acceder a precios diferenciados y material de marketing exclusivo.
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
