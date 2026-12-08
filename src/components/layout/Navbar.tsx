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
  { label: "Our Cakes", href: "#cakes" },
  { label: "Customise Order", href: "#customise" },
  { label: "About Us", href: "#about" },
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
      setScrolled(window.scrollY > 36);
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
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FFF7EB]/92 backdrop-blur-md shadow-md shadow-[#5C352A]/5 border-b border-[#F7C8D8]/60 py-2.5"
          : "bg-transparent py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="#home" className="flex items-center gap-3 group">
          <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-[#D9A08C] shadow-sm group-hover:scale-105 transition-transform">
            <Image
              src="/images/logo.png"
              alt="The Cakeist Hestia Logo"
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-lg sm:text-xl font-bold text-[#5C352A] tracking-tight">
              The Cakeist Hestia
            </span>
            <span className="block font-script text-sm text-[#D9A08C] -mt-0.5">
              Every Cake Tells a Sweet Story
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#5C352A]/85 hover:text-[#5C352A] relative py-1 transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#D9A08C] hover:after:w-full after:transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <motion.button
            type="button"
            onClick={() => setIsCartOpen(true)}
            animate={justAddedPulse ? { scale: [1, 1.22, 1] } : {}}
            transition={{ duration: 0.35 }}
            aria-label="Open shopping cart"
            className="relative p-2.5 rounded-full bg-white/85 hover:bg-[#FCE8EF] border border-[#F7C8D8] text-[#5C352A] shadow-sm transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#5C352A] text-[#FFF7EB] text-[11px] font-bold flex items-center justify-center shadow">
                {totalItems}
              </span>
            )}
          </motion.button>

          {authUser.authenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              {authUser.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FCE8EF] border border-[#D9A08C]/50 text-[#5C352A] text-xs font-semibold hover:bg-[#F7C8D8] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#D9A08C]" />
                  <span>Admin</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/85 border border-[#F7C8D8] text-[#5C352A] text-xs font-semibold hover:bg-[#FCE8EF] transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/85 border border-[#F7C8D8] text-[#5C352A] text-xs font-semibold hover:bg-[#FCE8EF] transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOrderNow}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#5C352A] text-[#FFF7EB] text-sm font-semibold hover:bg-[#482920] transition-colors shadow-sm"
          >
            Order Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2.5 rounded-full bg-white/85 border border-[#F7C8D8] text-[#5C352A]"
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
            className="md:hidden bg-[#FFF7EB]/98 backdrop-blur-md border-b border-[#F7C8D8] overflow-hidden"
          >
            <div className="px-5 py-4 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-base font-medium text-[#5C352A] border-b border-[#F7C8D8]/40"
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
                      className="py-2 text-base font-semibold text-[#D9A08C] border-b border-[#F7C8D8]/40"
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
                    className="py-2 text-left text-base font-medium text-[#5C352A] border-b border-[#F7C8D8]/40"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-base font-medium text-[#5C352A] border-b border-[#F7C8D8]/40"
                >
                  Login / Sign Up
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOrderNow();
                }}
                className="mt-2 w-full py-3 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm"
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
