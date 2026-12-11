"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  MapPin,
  Phone,
  Send,
  Loader2,
  MessageCircle,
} from "lucide-react";

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import type { ContactSettings } from "@/types/database";
import { buildGoogleMapsUrl } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid mobile/WhatsApp number is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  message: z.string().min(8, "Please write a short message"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection({ contact }: { contact: ContactSettings }) {
  const { showToast } = useToast();
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const cleanPhone = (contact.whatsapp_number || "9025658985").replace(
    /\D/g,
    ""
  );
  const waNumber = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;

  const onSubmit = async (values: ContactFormValues) => {
    setSending(true);
    setSentOk(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");
      setSentOk(true);
      showToast("Message sent! Sasmitha will reply shortly.");
      reset();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not send message",
        "error"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="py-24 sm:py-32 bg-[#FFF4E6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-script text-3xl text-[#C47B45] mb-2">
                Let&apos;s Bake Together
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#382018] mb-3 uppercase tracking-tight leading-[1.06]">
                LET&apos;S MAKE YOUR MOMENT SWEETER.
              </h2>
              <p className="text-sm sm:text-base text-[#382018]/75 leading-relaxed">
                Have a custom theme cake idea for a birthday, anniversary, or
                special celebration in Madurai? Reach out anytime!
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={buildGoogleMapsUrl(
                  contact.location ||
                    "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-[#F7C8D8] hover:bg-[#FCE8EF]/50 transition-colors group"
              >
                <MapPin className="w-5 h-5 text-[#D9A08C] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#5C352A] flex items-center gap-2">
                    <span>Location (Tap for Google Maps)</span>
                  </h3>
                  <p className="text-sm text-[#5C352A]/75 leading-relaxed">
                    {contact.location ||
                      "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"}
                  </p>
                </div>
              </a>

              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-[#F7C8D8] hover:bg-[#FCE8EF]/50 transition-colors"
              >
                <Phone className="w-5 h-5 text-[#D9A08C] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#5C352A]">
                    WhatsApp Orders &amp; Enquiries
                  </h3>
                  <p className="text-sm text-[#5C352A]/75">
                    +91 {contact.whatsapp_number || "9025658985"}
                  </p>
                </div>
              </a>

              <div className="rounded-2xl overflow-hidden border border-[#F7C8D8] shadow-sm bg-white h-48">
                <iframe
                  title="The Cakeist Hestia Madurai Location"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    contact.location ||
                      "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"
                  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <a
                  href={
                    contact.youtube_url ||
                    "https://www.youtube.com/@TheCakeistHestia"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#F7C8D8] text-xs font-semibold text-[#5C352A] hover:bg-[#FCE8EF] transition-colors"
                >
                  <YoutubeIcon className="w-4 h-4 text-rose-600" />
                  <span>YouTube</span>
                </a>

                {contact.instagram_url && (
                  <a
                    href={contact.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#F7C8D8] text-xs font-semibold text-[#5C352A] hover:bg-[#FCE8EF] transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4 text-[#D9A08C]" />
                    <span>Instagram</span>
                  </a>
                )}

                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat Now</span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 border border-[#F7C8D8] shadow-md">
            <h3 className="font-serif text-2xl font-bold text-[#5C352A] mb-5">
              Send a Custom Cake Inquiry
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                    Your Name *
                  </label>
                  <input
                    {...register("name")}
                    placeholder="Full Name"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                  />
                  {errors.name && (
                    <p className="text-xs text-rose-600 mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                    WhatsApp / Phone *
                  </label>
                  <input
                    {...register("phone")}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                  />
                  {errors.phone && (
                    <p className="text-xs text-rose-600 mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                  Message / Cake Details *
                </label>
                <textarea
                  {...register("message")}
                  rows={4}
                  placeholder="Tell us your occasion, date, preferred flavour, and theme..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                />
                {errors.message && (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm hover:bg-[#482920] transition-colors disabled:opacity-60"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{sending ? "Sending..." : "Send Inquiry"}</span>
              </button>

              {sentOk && (
                <p className="text-xs sm:text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5">
                  Inquiry sent to Sasmitha! We will reply on WhatsApp/phone
                  shortly.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
