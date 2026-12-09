"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag, ChevronDown } from "lucide-react";
import type { HeroSettings } from "@/types/database";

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
      className="relative min-h-[92vh] sm:min-h-screen flex items-center overflow-hidden bg-[#FFF7EB]"
    >
      {/* Full-Screen Local Baking Video Background (Zero-Lag GPU Composited) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <video
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-cover object-center transform-gpu will-change-transform"
        >
          <source src="/videos/hero-baking.mp4" type="video/mp4" />
        </video>

        {/* Soft Editorial Cream Readability Gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FFF7EB]/92 via-[#FFF7EB]/58 to-[#FFF7EB]/18"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#FFF7EB] via-transparent to-[#FFF7EB]/55"
        />
      </div>

      {/* Editorial Left Content */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full relative z-10 pt-24 pb-16">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-xl"
        >
          <p className="font-script text-2xl sm:text-3xl text-[#D9A08C] mb-2">
            {hero.tagline || "Every Cake Tells a Sweet Story."}
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-normal text-[#5C352A] leading-[1.08] tracking-tight mb-5">
            {hero.heading || "Handcrafted Happiness, One Cake at a Time."}
          </h1>

          <p className="text-sm sm:text-base text-[#5C352A]/85 max-w-md leading-relaxed mb-8">
            {hero.subtitle ||
              "Freshly baked with love, specially made for your sweetest moments."}
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <motion.a
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              href="#cakes"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-xs sm:text-sm tracking-wide shadow-lg shadow-[#5C352A]/15 hover:bg-[#482920] transition-colors"
            >
              <span>Explore Our Cakes</span>
              <ArrowRight className="w-4 h-4" />
            </motion.a>

            <motion.button
              type="button"
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              onClick={onOrderNow}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F7C8D8]/90 backdrop-blur-sm text-[#5C352A] font-semibold text-xs sm:text-sm border border-[#D9A08C]/40 hover:bg-[#F7C8D8] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order Your Cake</span>
            </motion.button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-[#5C352A]/75 font-medium">
            <span>100% Homemade in Madurai</span>
            <span className="w-1 h-1 rounded-full bg-[#D9A08C]" />
            <span>Egg &amp; Eggless</span>
            <span className="w-1 h-1 rounded-full bg-[#D9A08C]" />
            <span>Custom Celebrations</span>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <motion.a
        href="#cakes"
        aria-label="Scroll down"
        animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1 text-[11px] font-semibold tracking-widest uppercase text-[#5C352A]/70 hover:text-[#5C352A]"
      >
        <span>Scroll</span>
        <ChevronDown className="w-4 h-4" />
      </motion.a>
    </section>
  );
}
