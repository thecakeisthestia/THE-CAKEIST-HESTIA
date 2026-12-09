"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";

const CHAPTERS = [
  {
    num: "01",
    tag: "From Scratch",
    title: "Whisked & Baked Fresh.",
    desc: "Every sponge begins with pure farm butter, Madagascar vanilla, and rich cocoa — slowly baked in small batches in our Theppakulam home kitchen.",
  },
  {
    num: "02",
    tag: "Silky Layers",
    title: "Whipped Cream & Slow Drip.",
    desc: "Whipped pastel buttercream and warm Belgian chocolate ganache are poured gently so every layer stays feather-light and moist.",
  },
  {
    num: "03",
    tag: "Artisan Finish",
    title: "Hand-Garnished With Love.",
    desc: "Fresh strawberries, glossy cherries, and delicate rose-gold sugar pearls are placed by hand for a Pinterest-worthy centerpiece.",
  },
  {
    num: "04",
    tag: "Made to Share",
    title: "The First Sweet Slice.",
    desc: "Clean, soft layers built to cut effortlessly and melt in your mouth — crafted for Madurai's birthdays, anniversaries, and milestones.",
  },
];

export function CakeStoryScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (latest < 0.25) setActiveStep(0);
    else if (latest < 0.52) setActiveStep(1);
    else if (latest < 0.76) setActiveStep(2);
    else setActiveStep(3);
  });

  // Scroll-scrubbed transforms (GPU-only)
  const spongeScaleY = useTransform(smoothProgress, [0, 0.22], [0.45, 1]);
  const spongeY = useTransform(smoothProgress, [0, 0.22], [32, 0]);
  const frostingOpacity = useTransform(smoothProgress, [0.2, 0.36], [0, 1]);
  const dripScaleY = useTransform(smoothProgress, [0.28, 0.48], [0, 1]);
  const toppingsY = useTransform(smoothProgress, [0.48, 0.68], [-48, 0]);
  const toppingsOpacity = useTransform(smoothProgress, [0.48, 0.65], [0, 1]);
  const knifeY = useTransform(smoothProgress, [0.7, 0.86], [-90, 18]);
  const knifeOpacity = useTransform(
    smoothProgress,
    [0.68, 0.74, 0.94, 1],
    [0, 1, 1, 0.35]
  );
  const sliceX = useTransform(smoothProgress, [0.82, 0.98], [0, 68]);
  const sliceY = useTransform(smoothProgress, [0.82, 0.98], [0, 16]);
  const sliceRotate = useTransform(smoothProgress, [0.82, 0.98], [0, 6]);
  const progressBarHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      ref={containerRef}
      aria-label="Cake Baking and Cutting Journey"
      className="relative h-[260vh] bg-gradient-to-b from-[#FFF7EB] via-[#FCE8EF]/55 to-[#FFF7EB]"
    >
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LEFT: Editorial Scroll Chapters */}
            <div className="lg:col-span-6 flex items-start gap-5">
              {/* Vertical Scroll Progress Track */}
              <div className="hidden sm:flex flex-col items-center gap-3 pt-2">
                <span className="text-[11px] font-bold text-[#D9A08C]">
                  {CHAPTERS[activeStep].num}
                </span>
                <div className="w-1 h-40 rounded-full bg-[#F7C8D8]/60 overflow-hidden relative">
                  <motion.div
                    style={{ height: progressBarHeight }}
                    className="w-full bg-[#5C352A] rounded-full"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#5C352A]/45">
                  04
                </span>
              </div>

              <div className="flex-1 min-h-[210px] flex flex-col justify-center">
                <p className="font-script text-3xl text-[#D9A08C] mb-1">
                  {CHAPTERS[activeStep].tag}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5C352A] leading-tight mb-4 transition-all duration-300">
                  {CHAPTERS[activeStep].title}
                </h2>
                <p className="text-sm sm:text-base text-[#5C352A]/80 leading-relaxed max-w-md">
                  {CHAPTERS[activeStep].desc}
                </p>

                {/* Chapter Dots */}
                <div className="flex items-center gap-2 mt-7">
                  {CHAPTERS.map((ch, idx) => (
                    <span
                      key={ch.num}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeStep
                          ? "w-8 bg-[#5C352A]"
                          : "w-2 bg-[#D9A08C]/40"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-medium text-[#5C352A]/55">
                    Scroll to bake &amp; slice
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT: Scroll-Scrubbed Cake Baking & Cutting Stage */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-full max-w-[440px] aspect-square rounded-[2.5rem] bg-white/80 border border-[#F7C8D8] shadow-xl flex flex-col items-center justify-end pb-12 px-6 overflow-hidden">
                {/* Warm Oven / Patisserie Ambient Glow */}
                <div
                  aria-hidden="true"
                  className="absolute inset-10 rounded-full bg-gradient-to-tr from-[#FCE8EF] via-[#FFF7EB] to-[#F7C8D8]/40 blur-2xl pointer-events-none"
                />

                {/* Rose-Gold Patisserie Knife (descends in Step 04) */}
                <motion.div
                  style={{ y: knifeY, opacity: knifeOpacity }}
                  className="relative z-40 flex flex-col items-center -mb-6 pointer-events-none"
                >
                  <div className="w-3 h-10 rounded-full bg-[#5C352A] border border-[#D9A08C] shadow" />
                  <div className="w-1.5 h-16 bg-gradient-to-b from-[#e5e7eb] to-[#9ca3af] rounded-b-full shadow-md" />
                </motion.div>

                {/* Toppings Layer (Step 03) */}
                <motion.div
                  style={{ y: toppingsY, opacity: toppingsOpacity }}
                  className="relative z-30 flex items-end justify-center gap-3 -mb-2 pointer-events-none"
                >
                  <span className="text-2xl sm:text-3xl drop-shadow-sm">🍓</span>
                  <span className="text-2xl sm:text-3xl drop-shadow-sm">🍒</span>
                  <span className="text-2xl sm:text-3xl drop-shadow-sm">🍓</span>
                </motion.div>

                {/* Main Cake Body + Separating Slice */}
                <div className="relative z-20 flex items-end justify-center">
                  {/* Left / Main Cake */}
                  <motion.div
                    style={{
                      scaleY: spongeScaleY,
                      y: spongeY,
                      transformOrigin: "bottom",
                    }}
                    className="relative w-44 sm:w-52 h-28 rounded-t-2xl rounded-bl-lg bg-[#E6B88A] border border-[#D9A08C]/40 shadow-md overflow-hidden"
                  >
                    {/* Sponge Inner Crumb Lines */}
                    <div className="absolute inset-x-0 top-1/2 h-2 bg-[#FFF7EB]/85" />

                    {/* Pastel Pink Buttercream Frosting Overlay (Step 02) */}
                    <motion.div
                      style={{ opacity: frostingOpacity }}
                      className="absolute inset-0 bg-[#F7C8D8]"
                    >
                      {/* Chocolate Ganache Drip */}
                      <motion.div
                        style={{
                          scaleY: dripScaleY,
                          transformOrigin: "top",
                        }}
                        className="w-full"
                      >
                        <div className="h-4 bg-[#5C352A]" />
                        <div className="flex justify-around">
                          {[16, 26, 18, 28, 14].map((h, i) => (
                            <span
                              key={i}
                              style={{ height: `${h}px` }}
                              className="w-3.5 rounded-b-full bg-[#5C352A] block"
                            />
                          ))}
                        </div>
                      </motion.div>

                      {/* Rose-Gold Pearls */}
                      <div className="absolute bottom-2 inset-x-3 flex justify-between">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-[#D9A08C]"
                          />
                        ))}
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Cut Slice (Separates cleanly on Step 04!) */}
                  <motion.div
                    style={{
                      x: sliceX,
                      y: sliceY,
                      rotate: sliceRotate,
                      scaleY: spongeScaleY,
                      transformOrigin: "bottom",
                    }}
                    className="relative w-14 sm:w-16 h-28 rounded-tr-2xl rounded-br-lg bg-[#E6B88A] border-r border-t border-b border-[#D9A08C]/50 shadow-lg overflow-hidden -ml-1"
                  >
                    <div className="absolute inset-x-0 top-1/2 h-2.5 bg-[#FFF7EB]" />
                    <motion.div
                      style={{ opacity: frostingOpacity }}
                      className="absolute inset-x-0 top-0 h-5 bg-[#5C352A]"
                    />
                    <motion.div
                      style={{ opacity: frostingOpacity }}
                      className="absolute right-0 inset-y-0 w-2.5 bg-[#F7C8D8]"
                    />
                  </motion.div>
                </div>

                {/* Porcelain & Rose-Gold Cake Stand */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-72 sm:w-80 h-3.5 rounded-full bg-[#FFF7EB] border-2 border-[#D9A08C] shadow-md" />
                  <div className="w-14 h-8 bg-gradient-to-b from-[#D9A08C] to-[#b57d69] rounded-b-lg" />
                  <div className="w-32 h-3 rounded-full bg-[#D9A08C] shadow-lg" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
