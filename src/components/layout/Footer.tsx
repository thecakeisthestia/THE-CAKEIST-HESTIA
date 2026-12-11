"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MessageCircle, X } from "lucide-react";
import type { ContactSettings } from "@/types/database";
import { buildGoogleMapsUrl } from "@/lib/utils";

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

export function Footer({ contact }: { contact: ContactSettings }) {
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(
    null
  );

  const cleanPhone = (contact.whatsapp_number || "9025658985").replace(
    /\D/g,
    ""
  );
  const waNumber = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;

  return (
    <footer className="bg-[#241713] text-[#FFF4E6] pt-16 pb-8 border-t border-[#C47B45]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#FFF4E6]/15">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#D9A08C]">
                <Image
                  src="/images/logo.png"
                  alt="The Cakeist Hestia"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#FFF7EB]">
                  The Cakeist Hestia
                </h3>
                <p className="font-script text-lg text-[#F7C8D8]">
                  Every Cake Tells a Sweet Story.
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FFF7EB]/80 leading-relaxed max-w-md">
              Madurai-based home bakery by Sasmitha, crafting fresh, homemade
              birthday cakes, custom cakes, cupcakes, brownies, and desserts
              with love and creativity.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#F7C8D8]">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-[#FFF7EB]/80">
              <li>
                <a href="#home" className="hover:text-[#F7C8D8] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#cakes" className="hover:text-[#F7C8D8] transition-colors">
                  Our Cakes
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#F7C8D8] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#F7C8D8] transition-colors">
                  Gallery
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#F7C8D8] transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#F7C8D8]">
              Connect With Us
            </h4>
            <a
              href={buildGoogleMapsUrl(
                contact.location ||
                  "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm text-[#FFF7EB]/80 hover:text-[#F7C8D8] transition-colors leading-relaxed"
            >
              📍{" "}
              {contact.location ||
                "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"}
            </a>
            <p className="text-sm text-[#FFF7EB]/80">
              WhatsApp: +91 {contact.whatsapp_number || "9025658985"}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="p-2.5 rounded-full bg-[#FFF7EB]/10 hover:bg-[#F7C8D8] hover:text-[#5C352A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={
                  contact.youtube_url ||
                  "https://www.youtube.com/@TheCakeistHestia"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="p-2.5 rounded-full bg-[#FFF7EB]/10 hover:bg-[#F7C8D8] hover:text-[#5C352A] transition-colors"
              >
                <YoutubeIcon className="w-4 h-4" />
              </a>
              {contact.instagram_url && (
                <a
                  href={contact.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2.5 rounded-full bg-[#FFF7EB]/10 hover:bg-[#F7C8D8] hover:text-[#5C352A] transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF7EB]/70">
          <p>
            © {new Date().getFullYear()} The Cakeist Hestia. All rights
            reserved.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="hover:text-[#F7C8D8] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-[#F7C8D8] transition-colors"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#FFF7EB] text-[#5C352A] rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#F7C8D8] shadow-2xl relative">
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#FCE8EF]"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-2xl font-bold mb-3">
              {legalModal === "privacy"
                ? "Privacy Policy"
                : "Terms & Conditions"}
            </h3>
            {legalModal === "privacy" ? (
              <div className="text-sm space-y-3 text-[#5C352A]/85 leading-relaxed">
                <p>
                  The Cakeist Hestia respects your privacy. Customer contact
                  details (name, phone number, and Madurai delivery address) are
                  collected solely to prepare, confirm, and deliver your cake
                  orders.
                </p>
                <p>
                  We do not sell or share your personal details with third-party
                  marketers. Order details are transmitted securely to our
                  kitchen and via your chosen WhatsApp message.
                </p>
              </div>
            ) : (
              <div className="text-sm space-y-3 text-[#5C352A]/85 leading-relaxed">
                <p>
                  All cakes and desserts are freshly homemade to order in
                  Madurai. Please place custom cake orders at least 24 hours in
                  advance.
                </p>
                <p>
                  Orders placed on the website remain in &ldquo;Pending
                  Confirmation&rdquo; status until confirmed by The Cakeist
                  Hestia via WhatsApp. Delivery charges depend on area and order
                  value.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
