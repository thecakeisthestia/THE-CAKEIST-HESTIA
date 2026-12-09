"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REAL_STAGES = [
  {
    num: "01",
    tag: "Batter & Baking Tin",
    title: "Pouring Fresh Batter.",
    desc: "Pure butter, farm eggs, and silky homemade cake batter poured gently into the baking tin — ready for the oven.",
  },
  {
    num: "02",
    tag: "Baked & Piped",
    title: "Fresh Sponge & Cream Layers.",
    desc: "Warm golden sponge cooled and hand-piped layer by layer with velvety homemade buttercream.",
  },
  {
    num: "03",
    tag: "Artisan Finish",
    title: "Out of the Kitchen & Glazed.",
    desc: "Rich Belgian chocolate ganache and hand-piped swirls turn every homemade cake into a showpiece.",
  },
  {
    num: "04",
    tag: "The First Slice",
    title: "Cut & Ready to Celebrate.",
    desc: "Clean, soft layers sliced open to reveal moist crumb and creamy fillings — crafted fresh in Madurai.",
  },
];

export function CakeStoryScroll() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const stage1Ref = useRef<HTMLDivElement>(null);
  const stage2Ref = useRef<HTMLDivElement>(null);
  const stage3Ref = useRef<HTMLDivElement>(null);
  const stage4Ref = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onUpdate: (self) => {
            const p = self.progress;
            if (p < 0.25) setActiveIdx(0);
            else if (p < 0.5) setActiveIdx(1);
            else if (p < 0.75) setActiveIdx(2);
            else setActiveIdx(3);
          },
        },
      });

      tl.to(progressRef.current, { height: "100%", ease: "none", duration: 4 }, 0);

      // Stage 1 -> Stage 2
      tl.fromTo(
        stage1Ref.current,
        { scale: 1, opacity: 1 },
        { scale: 1.08, opacity: 0, duration: 0.8, ease: "power1.inOut" },
        0.75
      );
      tl.fromTo(
        stage2Ref.current,
        { scale: 1.08, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: "power1.inOut" },
        0.75
      );

      // Stage 2 -> Stage 3
      tl.to(
        stage2Ref.current,
        { scale: 1.08, opacity: 0, duration: 0.8, ease: "power1.inOut" },
        1.85
      );
      tl.fromTo(
        stage3Ref.current,
        { scale: 1.08, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: "power1.inOut" },
        1.85
      );

      // Stage 3 -> Stage 4 (Cut Cake Slice Reveal)
      tl.to(
        stage3Ref.current,
        { scale: 1.08, opacity: 0, duration: 0.8, ease: "power1.inOut" },
        2.9
      );
      tl.fromTo(
        stage4Ref.current,
        { scale: 1.08, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: "power1.inOut" },
        2.9
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const current = REAL_STAGES[activeIdx];

  return (
    <section
      ref={sectionRef}
      aria-label="Real Cake Baking and Cutting Journey"
      className="relative h-[320vh] bg-gradient-to-b from-[#FFF7EB] via-[#FCE8EF]/55 to-[#FFF7EB]"
    >
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LEFT: Real Baking & Cutting Story */}
            <div className="lg:col-span-5 flex items-start gap-5">
              <div className="hidden sm:flex flex-col items-center gap-3 pt-2">
                <span className="text-[11px] font-bold text-[#D9A08C]">
                  {current.num}
                </span>
                <div className="w-1 h-40 rounded-full bg-[#F7C8D8]/60 overflow-hidden relative">
                  <div
                    ref={progressRef}
                    style={{ height: "0%" }}
                    className="w-full bg-[#5C352A] rounded-full"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#5C352A]/45">
                  04
                </span>
              </div>

              <div className="flex-1 min-h-[210px] flex flex-col justify-center">
                <p className="font-script text-3xl text-[#D9A08C] mb-1">
                  {current.tag}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5C352A] leading-tight mb-4">
                  {current.title}
                </h2>
                <p className="text-sm sm:text-base text-[#5C352A]/80 leading-relaxed max-w-md">
                  {current.desc}
                </p>

                <div className="flex items-center gap-2 mt-7">
                  {REAL_STAGES.map((st, idx) => (
                    <span
                      key={st.num}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeIdx
                          ? "w-8 bg-[#5C352A]"
                          : "w-2 bg-[#D9A08C]/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: Real Photography & Video Scroll Frame (Zero Cartoons, Zero Lag) */}
            <div className="lg:col-span-7 flex items-center justify-center">
              <div className="relative w-full max-w-[560px] aspect-[4/3.4] rounded-[2.25rem] overflow-hidden border-4 border-white shadow-2xl bg-[#FCE8EF]">
                {/* Stage 1: Real Batter / Baking Video */}
                <div
                  ref={stage1Ref}
                  className="absolute inset-0 will-change-transform"
                >
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="w-full h-full object-cover"
                  >
                    <source src="/videos/hero-baking.mp4" type="video/mp4" />
                  </video>
                </div>

                {/* Stage 2: Real Cream Piping */}
                <div
                  ref={stage2Ref}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src="/images/story/1-pour-batter.jpg"
                    alt="Hand piping buttercream layers on homemade cake"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>

                {/* Stage 3: Real Freshly Baked & Glazed Cake */}
                <div
                  ref={stage3Ref}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src="/images/story/3-baked-cake.jpg"
                    alt="Freshly baked homemade chocolate drip cake"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>

                {/* Stage 4: Real Cut Cake Revealing Inner Layers */}
                <div
                  ref={stage4Ref}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src="/images/story/2-baking-oven.jpg"
                    alt="Cut cake slice revealing soft homemade sponge layers"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>

                {/* Subtle Bottom Stage Badge */}
                <div className="absolute bottom-4 left-4 z-20 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#F7C8D8] text-xs font-semibold text-[#5C352A] shadow-sm">
                  {current.num} • {current.tag}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
