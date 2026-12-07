"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowDown, Sparkles, ShoppingBag } from "lucide-react";
import type { HeroSettings } from "@/types/database";

const CakeScene = dynamic(() => import("@/components/three/CakeScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] sm:h-[460px] lg:h-[540px] flex items-center justify-center">
      <div className="w-44 h-44 rounded-full bg-gradient-to-br from-[#FCE8EF] to-[#F7C8D8]/60 animate-pulse flex items-center justify-center border border-[#D9A08C]/30 shadow-inner">
        <span className="font-script text-2xl text-[#5C352A]/70">
          Baking 3D Cake...
        </span>
      </div>
    </div>
  ),
});

interface HeroSectionProps {
  hero: HeroSettings;
  onOrderNow: () => void;
}

export function HeroSection({ hero, onOrderNow }: HeroSectionProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    queueMicrotask(() => setReducedMotion(mq.matches));
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-24 pb-14 overflow-hidden bg-gradient-to-b from-[#FCE8EF] via-[#FFF7EB] to-[#FFF7EB]"
    >
      {/* Soft Pastel Ambient Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#F7C8D8]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#D9A08C]/20 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Copy */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-[#F7C8D8] shadow-sm mb-5">
              <Sparkles className="w-4 h-4 text-[#D9A08C]" />
              <span className="text-xs sm:text-sm font-medium tracking-wide text-[#5C352A]">
                Madurai&apos;s Homemade Patisserie
              </span>
            </div>

            <p className="font-script text-2xl sm:text-3xl text-[#D9A08C] mb-2">
              {hero.tagline || "Every Cake Tells a Sweet Story."}
            </p>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#5C352A] leading-[1.12] tracking-tight mb-5">
              {hero.heading || "Handcrafted Happiness, One Cake at a Time."}
            </h1>

            <p className="text-base sm:text-lg text-[#5C352A]/80 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-8">
              {hero.subtitle ||
                "Freshly baked with love, specially made for your sweetest moments."}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <motion.a
                whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                href="#cakes"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm sm:text-base shadow-lg shadow-[#5C352A]/20 hover:bg-[#4a2a21] transition-colors"
              >
                <span>Explore Our Cakes</span>
                <ArrowDown className="w-4 h-4" />
              </motion.a>

              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                onClick={onOrderNow}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F7C8D8] text-[#5C352A] font-semibold text-sm sm:text-base border border-[#D9A08C]/50 shadow-md hover:bg-[#f3b5ca] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order Your Cake</span>
              </motion.button>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-[#5C352A]/75">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9A08C]" />
                100% Homemade & Fresh
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9A08C]" />
                Egg & Eggless Options
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9A08C]" />
                Custom Madurai Delivery
              </span>
            </div>
          </motion.div>

          {/* Right 3D Cake Experience */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            <div className="relative w-full max-w-[560px]">
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#F7C8D8]/45 via-[#FCE8EF]/60 to-[#FFF7EB]/40 blur-2xl"
              />
              <CakeScene reducedMotion={reducedMotion} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
