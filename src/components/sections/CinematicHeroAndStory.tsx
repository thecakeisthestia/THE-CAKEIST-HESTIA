"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface StoryScene {
  id: string;
  eyebrow: string;
  heading: string;
  subtitle: string;
  bg: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
}

const SCENES: StoryScene[] = [
  {
    id: "scene-01",
    eyebrow: "Scene 01 · The Art of Baking",
    heading: "BAKED TO PERFECTION.",
    subtitle:
      "Rich dark cocoa, farm-fresh butter, and Madagascar vanilla folded gently into every velvety sponge.",
    bg: "#FFF4E6",
    textColor: "#382018",
    mutedColor: "#5C352A",
    accentColor: "#C47B45",
  },
  {
    id: "scene-02",
    eyebrow: "Scene 02 · Layers of Love",
    heading: "BUILT IN LAYERS.",
    subtitle:
      "Velvety chocolate sponge, clouds of whipped cream, and glossy ganache balanced in harmony.",
    bg: "#C47B45",
    textColor: "#FFF9F1",
    mutedColor: "#FFF4E6",
    accentColor: "#241713",
  },
  {
    id: "scene-03",
    eyebrow: "Scene 03 · Chocolate Dream",
    heading: "RICH AT HEART.",
    subtitle:
      "Mirror-gloss Belgian chocolate ganache cascading slowly down chilled artisan tiers.",
    bg: "#382018",
    textColor: "#FFF4E6",
    mutedColor: "#F2C7AA",
    accentColor: "#E9A1B0",
  },
  {
    id: "scene-04",
    eyebrow: "Scene 04 · The Perfect Decoration",
    heading: "DECORATED WITH PASSION.",
    subtitle:
      "Hand-piped buttercream swirls and sun-ripened strawberries crowned one delicate detail at a time.",
    bg: "#F2C7AA",
    textColor: "#241713",
    mutedColor: "#382018",
    accentColor: "#C47B45",
  },
  {
    id: "scene-05",
    eyebrow: "Scene 05 · The Perfect Slice",
    heading: "ONE SLICE. ENDLESS HAPPINESS.",
    subtitle:
      "Cut cleanly to reveal moist cocoa crumb, silky cream ribbons, and bright berry heart.",
    bg: "#FFF4E6",
    textColor: "#382018",
    mutedColor: "#5C352A",
    accentColor: "#C47B45",
  },
  {
    id: "scene-06",
    eyebrow: "Scene 06 · The Final Masterpiece",
    heading: "MADE TO MAKE MOMENTS.",
    subtitle:
      "Handcrafted fresh to order in Madurai for birthdays, weddings, and unforgettable celebrations.",
    bg: "#241713",
    textColor: "#FFF4E6",
    mutedColor: "#F2C7AA",
    accentColor: "#E9A1B0",
  },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function bell(a: number, b: number, c: number, d: number, x: number): number {
  return smoothstep(a, b, x) * (1 - smoothstep(c, d, x));
}

export function CinematicHeroAndStory({
  onOrderNow,
}: {
  onOrderNow: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroCakeRef = useRef<HTMLDivElement>(null);
  const spongeRef = useRef<HTMLDivElement>(null);
  const layersGroupRef = useRef<HTMLDivElement>(null);
  const layerBaseRef = useRef<HTMLDivElement>(null);
  const layerCreamRef = useRef<HTMLDivElement>(null);
  const layerChocRef = useRef<HTMLDivElement>(null);
  const layerTopRef = useRef<HTMLDivElement>(null);
  const slicedCakeRef = useRef<HTMLDivElement>(null);

  const [activeScene, setActiveScene] = useState(-1); // -1 = Hero, 0..5 = Scene 01..06
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth < 768 || reducedMotion) return;
      setPointer({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          const p = self.progress;

          if (p < 0.12) {
            setActiveScene(-1);
          } else {
            const idx = Math.min(
              5,
              Math.floor(((p - 0.12) / 0.88) * SCENES.length)
            );
            setActiveScene(idx);
          }

          // Smooth visual choreography across 0..1
          const s1 = bell(0.1, 0.16, 0.24, 0.3, p); // Scene 01: Sponge
          const s2 = bell(0.24, 0.3, 0.4, 0.46, p); // Scene 02: Exploded Layers
          const s3 = bell(0.42, 0.48, 0.56, 0.62, p); // Scene 03: Chocolate Dream
          const s5 = bell(0.73, 0.78, 0.88, 0.93, p); // Scene 05: Sliced Cake
          const wholeWeight = Math.max(0, 1 - Math.max(s1, s2, s5));

          if (heroCakeRef.current) {
            const scale = 0.95 + wholeWeight * 0.12 + s3 * 0.08;
            const rotY = p * 45;
            heroCakeRef.current.style.opacity = String(wholeWeight);
            heroCakeRef.current.style.transform = `perspective(1200px) scale(${scale}) rotateY(${rotY % 18 - 9}deg)`;
          }

          if (spongeRef.current) {
            spongeRef.current.style.opacity = String(s1);
            spongeRef.current.style.transform = `scale(${0.88 + s1 * 0.18}) translateY(${(1 - s1) * 24}px)`;
          }

          if (layersGroupRef.current) {
            layersGroupRef.current.style.opacity = String(s2);
          }
          if (layerBaseRef.current) {
            layerBaseRef.current.style.transform = `translateY(${s2 * 88}px) scale(${0.92 + s2 * 0.08})`;
          }
          if (layerCreamRef.current) {
            layerCreamRef.current.style.transform = `translateY(${s2 * 22}px) translateX(${s2 * -14}px) scale(${0.92 + s2 * 0.08})`;
          }
          if (layerChocRef.current) {
            layerChocRef.current.style.transform = `translateY(${s2 * -36}px) translateX(${s2 * 14}px) scale(${0.92 + s2 * 0.08})`;
          }
          if (layerTopRef.current) {
            layerTopRef.current.style.transform = `translateY(${s2 * -95}px) scale(${0.92 + s2 * 0.08})`;
          }

          if (slicedCakeRef.current) {
            slicedCakeRef.current.style.opacity = String(s5);
            slicedCakeRef.current.style.transform = `scale(${0.9 + s5 * 0.16}) translateY(${(1 - s5) * 20}px)`;
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const currentBg =
    activeScene === -1 ? "#241713" : SCENES[activeScene]?.bg || "#241713";

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative w-full"
      style={{ height: "620vh" }}
    >
      {/* Sticky Full-Viewport Cinematic Stage */}
      <div
        className="sticky top-0 h-screen w-full overflow-hidden transition-colors duration-700 ease-out"
        style={{ backgroundColor: currentBg }}
      >
        {/* Soft Cinematic Spotlight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              activeScene === -1 || activeScene === 2 || activeScene === 5
                ? "radial-gradient(circle at 66% 50%, rgba(242,199,170,0.22) 0%, rgba(36,23,19,0) 62%)"
                : "radial-gradient(circle at 66% 50%, rgba(255,249,241,0.5) 0%, rgba(255,244,230,0) 65%)",
          }}
        />

        {/* Photorealistic Studio Cake Stage (Right Side on Desktop, Top-Center on Mobile) */}
        <div
          ref={stageRef}
          className="absolute inset-x-0 top-16 bottom-[36%] lg:inset-y-0 lg:left-[38%] lg:right-6 flex items-center justify-center pointer-events-none"
          style={{
            transform: reducedMotion
              ? undefined
              : `translate3d(${pointer.x * 10}px, ${pointer.y * 8}px, 0)`,
            transition: "transform 0.25s ease-out",
          }}
        >
          <div className="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[520px] lg:h-[520px] flex items-center justify-center">
            {/* Whole Signature Decorated Cake (Hero, Scene 03, Scene 04, Scene 06) */}
            <div
              ref={heroCakeRef}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
              style={{ opacity: 1 }}
            >
              <Image
                src="/images/stack/cake-top.png"
                alt="Handcrafted Belgian Chocolate & Strawberry Cake"
                fill
                sizes="(max-width: 768px) 320px, 520px"
                className="object-contain drop-shadow-[0_32px_48px_rgba(0,0,0,0.45)]"
                priority
              />
            </div>

            {/* Scene 01: Freshly Baked Moist Sponge */}
            <div
              ref={spongeRef}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
              style={{ opacity: 0 }}
            >
              <Image
                src="/images/stack/sponge-layer.png"
                alt="Freshly baked moist chocolate sponge layer"
                fill
                sizes="(max-width: 768px) 320px, 520px"
                className="object-contain drop-shadow-[0_28px_40px_rgba(56,32,24,0.35)]"
              />
            </div>

            {/* Scene 02: Exploded Real Photographic Layers */}
            <div
              ref={layersGroupRef}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
              style={{ opacity: 0 }}
            >
              <div
                ref={layerBaseRef}
                className="absolute w-[78%] h-[42%] will-change-transform"
              >
                <Image
                  src="/images/stack/cake-base.png"
                  alt="Bottom chocolate sponge layer"
                  fill
                  sizes="400px"
                  className="object-contain drop-shadow-xl"
                />
              </div>
              <div
                ref={layerCreamRef}
                className="absolute w-[76%] h-[38%] will-change-transform"
              >
                <Image
                  src="/images/stack/cream-layer.png"
                  alt="Whipped vanilla cream layer"
                  fill
                  sizes="400px"
                  className="object-contain drop-shadow-xl"
                />
              </div>
              <div
                ref={layerChocRef}
                className="absolute w-[74%] h-[34%] will-change-transform"
              >
                <Image
                  src="/images/stack/chocolate-slab.png"
                  alt="Belgian chocolate ganache layer"
                  fill
                  sizes="400px"
                  className="object-contain drop-shadow-xl"
                />
              </div>
              <div
                ref={layerTopRef}
                className="absolute w-[82%] h-[44%] will-change-transform"
              >
                <Image
                  src="/images/stack/cake-top.png"
                  alt="Decorated strawberry crown"
                  fill
                  sizes="420px"
                  className="object-contain drop-shadow-2xl"
                />
              </div>
            </div>

            {/* Scene 05: Real Sliced Cake + Inner Layers + Knife */}
            <div
              ref={slicedCakeRef}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
              style={{ opacity: 0 }}
            >
              <Image
                src="/images/stack/sliced-cake.png"
                alt="Sliced chocolate strawberry cake revealing inner sponge and cream layers"
                fill
                sizes="(max-width: 768px) 320px, 520px"
                className="object-contain drop-shadow-[0_32px_48px_rgba(56,32,24,0.35)]"
              />
            </div>
          </div>
        </div>

        {/* Hero Typography Overlay (activeScene === -1) */}
        <div
          className={`relative z-10 max-w-7xl mx-auto h-full px-5 sm:px-8 lg:px-12 pt-24 sm:pt-28 flex flex-col justify-end pb-12 lg:justify-center lg:pb-0 transition-all duration-500 ${
            activeScene === -1
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-6 pointer-events-none absolute inset-0"
          }`}
        >
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF4E6]/10 border border-[#F2C7AA]/30 text-[#F2C7AA] text-[11px] font-semibold uppercase tracking-[0.22em] mb-5 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              Madurai&apos;s Luxury Home Baking Studio
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold text-[#FFF4E6] leading-[1.03] tracking-tight uppercase">
              MADE WITH LOVE.
              <span className="block text-[#F2C7AA] mt-1">
                CRAFTED TO DELIGHT.
              </span>
            </h1>

            <p className="mt-5 text-sm sm:text-base lg:text-lg text-[#FFF4E6]/80 max-w-md leading-relaxed">
              Every celebration deserves something extraordinary. Discover
              handcrafted cakes made fresh with love.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollTo("cakes")}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFF4E6] text-[#241713] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#F2C7AA] transition-all shadow-lg"
              >
                <span>DISCOVER OUR CAKES</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo("customise")}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#F2C7AA]/45 text-[#FFF4E6] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#FFF4E6]/10 transition-all"
              >
                <span>CREATE YOUR CAKE</span>
              </button>
            </div>
          </div>

          {/* Subtle Scroll Indicator */}
          <button
            type="button"
            onClick={() => scrollTo("experience")}
            className="hidden sm:inline-flex items-center gap-2.5 text-[#F2C7AA]/85 hover:text-[#FFF4E6] text-xs uppercase tracking-[0.2em] font-semibold mt-10 w-fit transition-colors"
          >
            <span className="w-7 h-10 rounded-full border border-[#F2C7AA]/50 flex items-start justify-center p-1.5">
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </span>
            <span>Scroll to experience the art of cake</span>
          </button>
        </div>

        {/* Scenes 01 - 06 Editorial Storytelling Overlay */}
        {SCENES.map((scene, idx) => {
          const isActive = activeScene === idx;
          return (
            <div
              key={scene.id}
              className={`absolute inset-0 z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 flex flex-col justify-end pb-12 lg:justify-center lg:pb-0 transition-all duration-500 ${
                isActive
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 translate-y-6 pointer-events-none"
              }`}
            >
              <div className="max-w-lg">
                <p
                  className="text-xs font-bold uppercase tracking-[0.24em] mb-3"
                  style={{ color: scene.accentColor }}
                >
                  {scene.eyebrow}
                </p>

                <h2
                  className="font-serif text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.02] tracking-tight uppercase"
                  style={{ color: scene.textColor }}
                >
                  {scene.heading}
                </h2>

                <p
                  className="mt-4 text-sm sm:text-base lg:text-lg leading-relaxed max-w-md"
                  style={{ color: scene.mutedColor }}
                >
                  {scene.subtitle}
                </p>

                {idx === 5 && (
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#F2C7AA]/60">
                      <Image
                        src="/images/logo.png"
                        alt="The Cakeist Hestia"
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={onOrderNow}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#E9A1B0] text-[#241713] text-xs font-bold uppercase tracking-[0.18em] hover:bg-[#F2C7AA] transition-all shadow-lg"
                    >
                      <span>ORDER YOUR MASTERPIECE</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Minimal Scene Progress Indicator */}
        <div className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-20 flex-col gap-2.5 pointer-events-none">
          {[-1, 0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`block w-1.5 rounded-full transition-all duration-300 ${
                activeScene === i
                  ? "h-6 bg-[#C47B45]"
                  : "h-1.5 bg-[#C47B45]/35"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Anchor target for #experience */}
      <div
        id="experience"
        className="absolute left-0 w-full h-px pointer-events-none"
        style={{ top: "16%" }}
      />
    </section>
  );
}
