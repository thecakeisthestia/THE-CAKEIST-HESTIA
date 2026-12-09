"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, ShoppingBag, X, User, ShieldCheck, LogOut } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface NavbarProps {
  onOrderNow: () => void;
}

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "The Experience", href: "#experience" },
  { label: "Our Cakes", href: "#cakes" },
  { label: "Our Story", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ onOrderNow }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{
    authenticated: boolean;
    role: string | null;
    email?: string;
  }>({ authenticated: false, role: null });
  const { totalItems, setIsCartOpen, justAddedPulse } = useCart();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/auth/role")
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated) setAuthUser(d);
      })
      .catch(() => {});
  }, []);

  const handleSignOut = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    setAuthUser({ authenticated: false, role: null });
    window.location.reload();
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#FFF9F1]/92 backdrop-blur-md shadow-sm shadow-[#382018]/10 border-b border-[#C47B45]/20 py-2.5"
          : "bg-gradient-to-b from-[#241713]/70 to-transparent py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="#home" className="flex items-center gap-2 sm:gap-3 group min-w-0">
          <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-[#C47B45]/60 shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Image
              src="/images/logo.png"
              alt="The Cakeist Hestia Logo"
              fill
              sizes="44px"
              className="object-cover"
              priority
            />
          </div>
          <div className="leading-tight shrink-0">
            <span
              className={`block font-serif text-sm sm:text-lg font-bold tracking-wider uppercase whitespace-nowrap transition-colors ${
                scrolled ? "text-[#382018]" : "text-[#FFF4E6]"
              }`}
            >
              The Cakeist Hestia
            </span>
            <span
              className={`block font-script text-xs sm:text-sm -mt-0.5 whitespace-nowrap transition-colors ${
                scrolled ? "text-[#C47B45]" : "text-[#F2C7AA]"
              }`}
            >
              Handcrafted in Madurai
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 shrink-0">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-[11px] xl:text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap relative py-1 transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#C47B45] hover:after:w-full after:transition-all ${
                scrolled
                  ? "text-[#382018]/85 hover:text-[#382018]"
                  : "text-[#FFF4E6]/85 hover:text-[#FFF4E6]"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <motion.button
            type="button"
            onClick={() => setIsCartOpen(true)}
            animate={justAddedPulse ? { scale: [1, 1.22, 1] } : {}}
            transition={{ duration: 0.35 }}
            aria-label="Open shopping bag"
            className={`relative p-2.5 rounded-full border transition-colors ${
              scrolled
                ? "bg-[#FFF4E6] hover:bg-[#F2C7AA]/30 border-[#C47B45]/30 text-[#382018]"
                : "bg-[#FFF4E6]/10 hover:bg-[#FFF4E6]/20 border-[#FFF4E6]/25 text-[#FFF4E6]"
            }`}
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#C47B45] text-[#FFF9F1] text-[11px] font-bold flex items-center justify-center shadow">
                {totalItems}
              </span>
            )}
          </motion.button>

          {authUser.authenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              {authUser.role === "admin" && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors ${
                    scrolled
                      ? "bg-[#E9A1B0]/25 border-[#C47B45]/40 text-[#382018] hover:bg-[#E9A1B0]/40"
                      : "bg-[#FFF4E6]/15 border-[#F2C7AA]/40 text-[#FFF4E6] hover:bg-[#FFF4E6]/25"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C47B45]" />
                  <span>Admin</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors ${
                  scrolled
                    ? "bg-[#FFF4E6] border-[#C47B45]/30 text-[#382018] hover:bg-[#F2C7AA]/30"
                    : "bg-[#FFF4E6]/10 border-[#FFF4E6]/25 text-[#FFF4E6] hover:bg-[#FFF4E6]/20"
                }`}
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors ${
                scrolled
                  ? "bg-[#FFF4E6] border-[#C47B45]/30 text-[#382018] hover:bg-[#F2C7AA]/30"
                  : "bg-[#FFF4E6]/10 border-[#FFF4E6]/25 text-[#FFF4E6] hover:bg-[#FFF4E6]/20"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOrderNow}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-all shadow-sm ${
              scrolled
                ? "bg-[#382018] text-[#FFF4E6] hover:bg-[#241713]"
                : "bg-[#FFF4E6] text-[#241713] hover:bg-[#F2C7AA]"
            }`}
          >
            Order Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`lg:hidden p-2.5 rounded-full border transition-colors ${
              scrolled
                ? "bg-[#FFF4E6] border-[#C47B45]/30 text-[#382018]"
                : "bg-[#FFF4E6]/10 border-[#FFF4E6]/25 text-[#FFF4E6]"
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#FFF9F1]/98 backdrop-blur-md border-b border-[#C47B45]/25 overflow-hidden text-[#382018]"
          >
            <div className="px-5 py-4 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-sm font-semibold uppercase tracking-wider text-[#382018] border-b border-[#C47B45]/15"
                >
                  {link.label}
                </a>
              ))}
              {authUser.authenticated ? (
                <>
                  {authUser.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="py-2 text-sm font-semibold text-[#C47B45] border-b border-[#C47B45]/15"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleSignOut();
                    }}
                    className="py-2 text-left text-sm font-medium text-[#382018] border-b border-[#C47B45]/15"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-sm font-medium text-[#382018] border-b border-[#C47B45]/15"
                >
                  Account / Sign In
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOrderNow();
                }}
                className="mt-2 w-full py-3 rounded-full bg-[#382018] text-[#FFF4E6] font-bold uppercase tracking-wider text-xs"
              >
                Order Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
