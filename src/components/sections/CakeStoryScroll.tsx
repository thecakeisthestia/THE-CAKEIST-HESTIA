"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SCENES = [
  {
    num: "01",
    stage: "INGREDIENTS",
    title: "Pure Homemade Ingredients",
    desc: "Fine pastry flour, farm eggs, fresh milk, raw cane sugar, and pure cultured butter measured with care.",
  },
  {
    num: "02",
    stage: "INGREDIENTS",
    title: "Into the Mixing Bowl",
    desc: "Each ingredient glides together into our stainless patisserie bowl, ready for a velvety batter.",
  },
  {
    num: "03",
    stage: "MIXING",
    title: "Whisked to Perfection",
    desc: "Our brass whisk folds air into the batter until it turns glossy, light, and lump-free.",
  },
  {
    num: "04",
    stage: "MIXING",
    title: "Poured Into the Mould",
    desc: "Silky cake batter flows smoothly into a buttered round baking tin.",
  },
  {
    num: "05",
    stage: "BAKING",
    title: "Rising in Warm Oven Glow",
    desc: "Slow-baked in small batches in Theppakulam, Madurai until golden, soft, and fragrant.",
  },
  {
    num: "06",
    stage: "BAKING",
    title: "Fresh Out on the Stand",
    desc: "The warm sponge rests on our rose-gold pedestal, ready for handcrafted patisserie finishing.",
  },
  {
    num: "07",
    stage: "DECORATING",
    title: "Smooth Cream Frosting",
    desc: "Whipped strawberry-pink buttercream spreads seamlessly around every layer.",
  },
  {
    num: "08",
    stage: "DECORATING",
    title: "Chocolate Drip & Strawberries",
    desc: "Rich Belgian chocolate ganache cascades down the sides, crowned with fresh strawberries and pearls.",
  },
  {
    num: "09",
    stage: "CAKE CUTTING",
    title: "The First Gentle Cut",
    desc: "A patisserie cake knife glides smoothly down through the ganache and soft buttercream.",
  },
  {
    num: "10",
    stage: "ORDERING",
    title: "Layered Texture Revealed",
    desc: "A clean slice moves forward, revealing moist sponge and creamy layers made to celebrate.",
  },
];

export function CakeStoryScroll() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);

  // Refs for GSAP ScrollTrigger targets
  const ingredientsRef = useRef<HTMLDivElement>(null);
  const bowlGroupRef = useRef<HTMLDivElement>(null);
  const whiskRef = useRef<HTMLDivElement>(null);
  const batterStreamRef = useRef<HTMLDivElement>(null);
  const ovenGlowRef = useRef<HTMLDivElement>(null);
  const spongeRef = useRef<HTMLDivElement>(null);
  const frostingRef = useRef<HTMLDivElement>(null);
  const dripRef = useRef<HTMLDivElement>(null);
  const toppingsRef = useRef<HTMLDivElement>(null);
  const knifeRef = useRef<HTMLDivElement>(null);
  const sliceRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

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
          scrub: 0.7,
          onUpdate: (self) => {
            const idx = Math.min(9, Math.floor(self.progress * 10));
            setSceneIdx(idx);
          },
        },
      });

      // Progress bar
      tl.to(progressBarRef.current, { height: "100%", ease: "none", duration: 10 }, 0);

      // Scene 1 -> 2: Ingredients appear separately then drop into bowl (0..2)
      tl.fromTo(
        ingredientsRef.current,
        { opacity: 1, y: 0, scale: 1 },
        { opacity: 0, y: 65, scale: 0.55, duration: 1.4, ease: "power2.inOut" },
        0.6
      );
      tl.fromTo(
        bowlGroupRef.current,
        { opacity: 0, scale: 0.85 },
        { opacity: 1, scale: 1, duration: 0.8 },
        0.4
      );

      // Scene 3: Whisk rotates & mixes (2..3)
      tl.fromTo(
        whiskRef.current,
        { opacity: 0, y: -30, rotate: 0 },
        { opacity: 1, y: 0, rotate: 360, duration: 1.2, ease: "power1.inOut" },
        2.0
      );
      tl.to(whiskRef.current, { opacity: 0, y: -25, duration: 0.5 }, 3.1);

      // Scene 4: Batter flows into baking mould (3..4)
      tl.to(bowlGroupRef.current, { opacity: 0, y: -20, duration: 0.6 }, 3.2);
      tl.fromTo(
        batterStreamRef.current,
        { opacity: 0, scaleY: 0 },
        { opacity: 1, scaleY: 1, duration: 0.8 },
        3.2
      );
      tl.to(batterStreamRef.current, { opacity: 0, duration: 0.5 }, 4.0);

      // Scene 5 & 6: Oven glow + Cake rises & lands on stand (4..6)
      tl.fromTo(
        ovenGlowRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8 },
        4.0
      );
      tl.fromTo(
        spongeRef.current,
        { opacity: 0, scaleY: 0.35, y: 30 },
        { opacity: 1, scaleY: 1, y: 0, duration: 1.4, ease: "power2.out" },
        4.1
      );
      tl.to(ovenGlowRef.current, { opacity: 0.25, duration: 0.6 }, 5.4);

      // Scene 7: Cream frosting spreads smoothly (6..7)
      tl.fromTo(
        frostingRef.current,
        { opacity: 0, scaleY: 0.2 },
        { opacity: 1, scaleY: 1, duration: 1.0, ease: "power2.out" },
        6.0
      );

      // Scene 8: Chocolate drip & strawberries appear (7..8)
      tl.fromTo(
        dripRef.current,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.9, ease: "power2.out" },
        7.0
      );
      tl.fromTo(
        toppingsRef.current,
        { opacity: 0, y: -45 },
        { opacity: 1, y: 0, duration: 0.9, ease: "bounce.out" },
        7.3
      );

      // Scene 9: Knife enters & cuts (8..9)
      tl.fromTo(
        knifeRef.current,
        { opacity: 0, y: -80 },
        { opacity: 1, y: 16, duration: 0.9, ease: "power2.inOut" },
        8.2
      );

      // Scene 10: Cake slice moves forward revealing inner layers (9..10)
      tl.to(
        sliceRef.current,
        { x: 66, y: 14, rotate: 6, duration: 1.0, ease: "power2.out" },
        9.0
      );
      tl.to(knifeRef.current, { opacity: 0.25, duration: 0.5 }, 9.3);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const current = SCENES[sceneIdx];

  return (
    <section
      ref={sectionRef}
      aria-label="10-Scene Cake Baking and Cutting Journey"
      className="relative h-[420vh] bg-gradient-to-b from-[#FFF8F0] via-[#FCE8EF]/60 to-[#FFF8F0]"
    >
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LEFT: 10-Scene Editorial Storytelling */}
            <div className="lg:col-span-6 flex items-start gap-5">
              <div className="hidden sm:flex flex-col items-center gap-3 pt-2">
                <span className="text-[11px] font-bold text-[#E8A0B0]">
                  {current.num}
                </span>
                <div className="w-1 h-44 rounded-full bg-[#F5B8C8]/50 overflow-hidden relative">
                  <div
                    ref={progressBarRef}
                    style={{ height: "0%" }}
                    className="w-full bg-[#54372F] rounded-full"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#54372F]/45">
                  10
                </span>
              </div>

              <div className="flex-1 min-h-[220px] flex flex-col justify-center">
                <span className="inline-block w-fit px-3 py-1 rounded-full bg-[#FFD8C2]/70 text-[10px] font-bold tracking-widest uppercase text-[#54372F] mb-3">
                  {current.stage} • Scene {current.num}/10
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#54372F] leading-tight mb-4">
                  {current.title}
                </h2>
                <p className="text-sm sm:text-base text-[#54372F]/80 leading-relaxed max-w-md">
                  {current.desc}
                </p>

                <div className="flex items-center gap-1.5 mt-7">
                  {SCENES.map((s, idx) => (
                    <span
                      key={s.num}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === sceneIdx
                          ? "w-6 bg-[#54372F]"
                          : idx < sceneIdx
                          ? "w-2 bg-[#E8A0B0]"
                          : "w-1.5 bg-[#F5B8C8]/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: 10-Scene Visual Stage */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-full max-w-[440px] aspect-square rounded-[2.5rem] bg-white/85 border border-[#F5B8C8] shadow-xl flex flex-col items-center justify-end pb-12 px-6 overflow-hidden">
                {/* Warm Oven Glow (Scene 5) */}
                <div
                  ref={ovenGlowRef}
                  style={{ opacity: 0 }}
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#FFD8C2]/80 via-[#FFF8F0] to-[#F5B8C8]/50 blur-2xl pointer-events-none"
                />

                {/* Scene 1: Floating Ingredients */}
                <div
                  ref={ingredientsRef}
                  className="absolute top-12 inset-x-6 flex items-center justify-around text-center z-30 pointer-events-none"
                >
                  {[
                    { icon: "🌾", label: "Flour" },
                    { icon: "🥚", label: "Eggs" },
                    { icon: "🥛", label: "Milk" },
                    { icon: "🍯", label: "Sugar" },
                    { icon: "🧈", label: "Butter" },
                  ].map((ing) => (
                    <div
                      key={ing.label}
                      className="flex flex-col items-center gap-1 px-2 py-1.5 rounded-2xl bg-[#FFF8F0] border border-[#F5B8C8] shadow-sm"
                    >
                      <span className="text-xl">{ing.icon}</span>
                      <span className="text-[10px] font-bold text-[#54372F]">
                        {ing.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Scene 2 & 3: Mixing Bowl + Rotating Whisk */}
                <div
                  ref={bowlGroupRef}
                  style={{ opacity: 0 }}
                  className="absolute bottom-24 flex flex-col items-center z-20 pointer-events-none"
                >
                  <div
                    ref={whiskRef}
                    style={{ opacity: 0 }}
                    className="text-3xl mb-1"
                  >
                    🥄
                  </div>
                  <div className="w-40 h-20 rounded-b-[3rem] bg-gradient-to-b from-[#e5e7eb] to-[#cbd5e1] border-2 border-white shadow-lg flex items-start justify-center overflow-hidden">
                    <div className="w-36 h-4 rounded-full bg-[#FFD8C2] mt-1" />
                  </div>
                </div>

                {/* Scene 4: Flowing Batter Stream */}
                <div
                  ref={batterStreamRef}
                  style={{ opacity: 0, transformOrigin: "top" }}
                  className="absolute top-24 w-6 h-32 rounded-full bg-gradient-to-b from-[#FFD8C2] to-[#E6B88A] z-20 pointer-events-none"
                />

                {/* Scene 9: Cake Knife */}
                <div
                  ref={knifeRef}
                  style={{ opacity: 0 }}
                  className="relative z-40 flex flex-col items-center -mb-6 pointer-events-none"
                >
                  <div className="w-3 h-10 rounded-full bg-[#54372F] border border-[#E8A0B0] shadow" />
                  <div className="w-1.5 h-16 bg-gradient-to-b from-[#e5e7eb] to-[#9ca3af] rounded-b-full shadow-md" />
                </div>

                {/* Scene 8: Strawberries & Toppings */}
                <div
                  ref={toppingsRef}
                  style={{ opacity: 0 }}
                  className="relative z-30 flex items-end justify-center gap-3 -mb-2 pointer-events-none"
                >
                  <span className="text-2xl sm:text-3xl">🍓</span>
                  <span className="text-2xl sm:text-3xl">🍒</span>
                  <span className="text-2xl sm:text-3xl">🍓</span>
                </div>

                {/* Scene 5-10: Sponge + Frosting + Drip + Separating Slice */}
                <div
                  ref={spongeRef}
                  style={{ opacity: 0, transformOrigin: "bottom" }}
                  className="relative z-20 flex items-end justify-center"
                >
                  <div className="relative w-44 sm:w-52 h-28 rounded-t-2xl rounded-bl-lg bg-[#E6B88A] border border-[#E8A0B0]/40 shadow-md overflow-hidden">
                    <div className="absolute inset-x-0 top-1/2 h-2 bg-[#FFF8F0]/85" />
                    <div
                      ref={frostingRef}
                      style={{ opacity: 0, transformOrigin: "bottom" }}
                      className="absolute inset-0 bg-[#F5B8C8]"
                    >
                      <div
                        ref={dripRef}
                        style={{ transformOrigin: "top" }}
                        className="w-full"
                      >
                        <div className="h-4 bg-[#54372F]" />
                        <div className="flex justify-around">
                          {[16, 26, 18, 28, 14].map((h, i) => (
                            <span
                              key={i}
                              style={{ height: `${h}px` }}
                              className="w-3.5 rounded-b-full bg-[#54372F] block"
                            />
                          ))}
                        </div>
                      </div>
                      <div className="absolute bottom-2 inset-x-3 flex justify-between">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-[#FFF8F0]"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Scene 10: Cut Slice */}
                  <div
                    ref={sliceRef}
                    className="relative w-14 sm:w-16 h-28 rounded-tr-2xl rounded-br-lg bg-[#E6B88A] border-r border-t border-b border-[#E8A0B0]/50 shadow-lg overflow-hidden -ml-1"
                  >
                    <div className="absolute inset-x-0 top-1/2 h-2.5 bg-[#FFF8F0]" />
                    <div className="absolute inset-x-0 top-0 h-5 bg-[#54372F]" />
                    <div className="absolute right-0 inset-y-0 w-2.5 bg-[#F5B8C8]" />
                  </div>
                </div>

                {/* Cake Stand */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-72 sm:w-80 h-3.5 rounded-full bg-[#FFF8F0] border-2 border-[#E8A0B0] shadow-md" />
                  <div className="w-14 h-8 bg-gradient-to-b from-[#E8A0B0] to-[#b57d69] rounded-b-lg" />
                  <div className="w-32 h-3 rounded-full bg-[#E8A0B0] shadow-lg" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
