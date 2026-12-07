"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  const cleanPhone = (whatsappNumber || "9025658985").replace(/\D/g, "");
  const waNumber = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;

  return (
    <a
      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
        "Hello The Cakeist Hestia! I would like to enquire about a cake order."
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-900/20 hover:bg-emerald-700 hover:scale-105 transition-all"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-xs font-semibold">
        WhatsApp Us
      </span>
    </a>
  );
}
