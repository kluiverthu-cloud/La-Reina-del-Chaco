"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, MailOpen, Trash2, X } from "lucide-react";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(
    null
  );

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    try {
      const res = await fetch("/api/v1/admin/messages");
      const data = await res.json();
      if (data.success) {
        setMessages(data.data.items || []);
        setUnreadCount(data.data.unread_count || 0);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  }

  async function openMessage(message: ContactMessage) {
    setSelectedMessage(message);

    if (!message.is_read) {
      try {
        await fetch(`/api/v1/admin/messages/${message.id}`);
        fetchMessages();
      } catch (error) {
        console.error("Error marking as read:", error);
      }
    }
  }

  async function deleteMessage(id: string) {
    if (!confirm("¿Eliminar este mensaje?")) return;

    try {
      const res = await fetch(`/api/v1/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSelectedMessage(null);
        fetchMessages();
      }
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-48"></div>
          <div className="h-64 bg-stone-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif text-stone-900">Mensajes</h1>
        <p className="text-stone-500 mt-1">
          Mensajes de contacto de tus clientes
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-primary text-white text-xs rounded-full">
              {unreadCount} sin leer
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Messages List */}
        <Card>
          <CardHeader>
            <CardTitle>Bandeja de entrada ({messages.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {messages.length === 0 ? (
              <p className="text-center text-stone-500 py-8">
                No hay mensajes
              </p>
            ) : (
              <div className="space-y-2">
                {messages.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => openMessage(msg)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors ${
                      selectedMessage?.id === msg.id
                        ? "border-primary bg-primary/5"
                        : "border-stone-200 hover:border-stone-300"
                    } ${!msg.is_read ? "bg-blue-50" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-1 ${
                          msg.is_read ? "text-stone-400" : "text-primary"
                        }`}
                      >
                        {msg.is_read ? (
                          <MailOpen size={18} />
                        ) : (
                          <Mail size={18} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p
                            className={`font-medium truncate ${
                              !msg.is_read ? "text-stone-900" : "text-stone-600"
                            }`}
                          >
                            {msg.name}
                          </p>
                          <span className="text-xs text-stone-400 ml-2 whitespace-nowrap">
                            {formatDate(msg.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-stone-500 truncate">
                          {msg.subject || msg.message.substring(0, 50)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Message Detail */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {selectedMessage ? "Detalle del mensaje" : "Selecciona un mensaje"}
            </CardTitle>
            {selectedMessage && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteMessage(selectedMessage.id)}
                >
                  <Trash2 size={14} className="mr-1" />
                  Eliminar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedMessage(null)}
                >
                  <X size={14} />
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {selectedMessage ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-stone-500">De:</p>
                    <p className="font-medium">{selectedMessage.name}</p>
                  </div>
                  <div>
                    <p className="text-stone-500">Email:</p>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="text-primary hover:underline"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                  {selectedMessage.phone && (
                    <div>
                      <p className="text-stone-500">Teléfono:</p>
                      <a
                        href={`tel:${selectedMessage.phone}`}
                        className="text-primary hover:underline"
                      >
                        {selectedMessage.phone}
                      </a>
                    </div>
                  )}
                  <div>
                    <p className="text-stone-500">Fecha:</p>
                    <p>{formatDate(selectedMessage.created_at)}</p>
                  </div>
                </div>

                {selectedMessage.subject && (
                  <div>
                    <p className="text-stone-500 text-sm">Asunto:</p>
                    <p className="font-medium">{selectedMessage.subject}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <p className="text-stone-500 text-sm mb-2">Mensaje:</p>
                  <div className="bg-stone-50 p-4 rounded-lg whitespace-pre-wrap">
                    {selectedMessage.message}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button asChild>
                    <a href={`mailto:${selectedMessage.email}`}>
                      Responder por email
                    </a>
                  </Button>
                  {selectedMessage.phone && (
                    <Button variant="outline" asChild>
                      <a href={`https://wa.me/${selectedMessage.phone.replace(/\D/g, "")}`} target="_blank">
                        WhatsApp
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-center text-stone-500 py-12">
                Selecciona un mensaje de la lista para ver los detalles
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
