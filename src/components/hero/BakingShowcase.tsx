"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, Flame, Heart } from "lucide-react";

export function BakingShowcase({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  return (
    <div className="relative w-full max-w-[540px] mx-auto py-6">
      {/* Main Baking Studio Frame (Zero-Lag GPU-Accelerated) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative rounded-[2.25rem] overflow-hidden border-4 border-white shadow-2xl shadow-[#5C352A]/15 bg-[#FCE8EF] aspect-[4/4.2]"
      >
        {/* Smooth Looping Baking / Cake Decorating Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85"
          className="w-full h-full object-cover scale-105"
        >
          <source
            src="https://videos.pexels.com/video-files/3992373/3992373-sd_640_360_25fps.mp4"
            type="video/mp4"
          />
        </video>

        {/* Warm Patisserie Gradient Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#5C352A]/55 via-transparent to-[#FCE8EF]/20 pointer-events-none"
        />

        {/* Top-left Live Kitchen Pill */}
        <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#F7C8D8] shadow-sm">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          <span className="text-xs font-semibold text-[#5C352A]">
            Freshly Baking in Madurai
          </span>
        </div>

        {/* Bottom Caption */}
        <div className="absolute bottom-5 inset-x-5 rounded-2xl bg-white/90 backdrop-blur-md p-4 border border-[#F7C8D8] shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#D9A08C] shrink-0">
              <Image
                src="/images/logo.png"
                alt="The Cakeist Hestia"
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-serif font-bold text-sm text-[#5C352A]">
                Handcrafted Custom Cakes
              </p>
              <p className="text-xs text-[#5C352A]/70">
                100% Homemade • Pure Butter • Belgian Chocolate
              </p>
            </div>
          </div>
          <Flame className="w-5 h-5 text-[#D9A08C] shrink-0" />
        </div>
      </motion.div>

      {/* Floating Decorative Badges (GPU-only transform animations) */}
      {!reducedMotion && (
        <>
          <motion.div
            animate={{ y: [-6, 6, -6], rotate: [-2, 2, -2] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:flex absolute -top-2 -right-3 px-4 py-2 rounded-2xl bg-white/95 border border-[#F7C8D8] shadow-lg items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#D9A08C]" />
            <span className="text-xs font-bold text-[#5C352A]">
              Egg &amp; Eggless
            </span>
          </motion.div>

          <motion.div
            animate={{ y: [6, -6, 6], rotate: [2, -2, 2] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:flex absolute -bottom-2 -left-4 px-4 py-2 rounded-2xl bg-[#FFF7EB]/95 border border-[#D9A08C]/50 shadow-lg items-center gap-2"
          >
            <Heart className="w-4 h-4 text-rose-500 fill-rose-400" />
            <span className="text-xs font-bold text-[#5C352A]">
              Baked With Love
            </span>
          </motion.div>
        </>
      )}
    </div>
  );
}
