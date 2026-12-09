"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CakeExperience = dynamic(
  () =>
    import("@/components/three/CakeExperience").then((m) => m.CakeExperience),
  { ssr: false }
);

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface StoryScene {
  id: string;
  eyebrow: string;
  heading: string;
  subtitle: string;
  bg: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  isDark: boolean;
}

const SCENES: StoryScene[] = [
  {
    id: "scene-01",
    eyebrow: "Scene 01 · Rotating Cake",
    heading: "THE ART OF BAKING.",
    subtitle:
      "Rich dark cocoa, farm-fresh butter, and Madagascar vanilla folded gently into every velvety sponge.",
    bg: "#FFF4E6",
    textColor: "#382018",
    mutedColor: "#5C352A",
    accentColor: "#C47B45",
    isDark: false,
  },
  {
    id: "scene-02",
    eyebrow: "Scene 02 · Exploded Layers",
    heading: "BUILT WITH LOVE, LAYER BY LAYER.",
    subtitle:
      "Three moist chocolate sponges, whipped vanilla cream, and ruby strawberry filling floating in harmony.",
    bg: "#C47B45",
    textColor: "#FFF9F1",
    mutedColor: "#FFF4E6",
    accentColor: "#241713",
    isDark: false,
  },
  {
    id: "scene-03",
    eyebrow: "Scene 03 · Cream Application",
    heading: "EVERY DETAIL MATTERS.",
    subtitle:
      "Silky hand-spread buttercream and delicate piped rosettes sculpted smoothly around every tier.",
    bg: "#F2C7AA",
    textColor: "#241713",
    mutedColor: "#382018",
    accentColor: "#C47B45",
    isDark: false,
  },
  {
    id: "scene-04",
    eyebrow: "Scene 04 · Chocolate Dripping",
    heading: "PURE CHOCOLATE PERFECTION.",
    subtitle:
      "Mirror-gloss Belgian dark chocolate ganache cascading slowly down chilled artisan tiers.",
    bg: "#382018",
    textColor: "#FFF4E6",
    mutedColor: "#F2C7AA",
    accentColor: "#E9A1B0",
    isDark: true,
  },
  {
    id: "scene-05",
    eyebrow: "Scene 05 · Strawberry Decoration",
    heading: "DECORATED WITH PASSION.",
    subtitle:
      "Sun-ripened strawberries and chocolate curls crowned one delicate detail at a time.",
    bg: "#E9A1B0",
    textColor: "#241713",
    mutedColor: "#382018",
    accentColor: "#382018",
    isDark: false,
  },
  {
    id: "scene-06",
    eyebrow: "Scene 06 · Realistic Cake Cutting",
    heading: "ONE SLICE. ENDLESS HAPPINESS.",
    subtitle:
      "Cut cleanly to reveal moist cocoa crumb, silky cream ribbons, and bright berry heart.",
    bg: "#FFF9F1",
    textColor: "#382018",
    mutedColor: "#5C352A",
    accentColor: "#C47B45",
    isDark: false,
  },
  {
    id: "scene-07",
    eyebrow: "Scene 07 · Final Masterpiece",
    heading: "MADE FOR YOUR SWEETEST MOMENTS.",
    subtitle:
      "Handcrafted fresh to order in Madurai for birthdays, weddings, and unforgettable celebrations.",
    bg: "#241713",
    textColor: "#FFF4E6",
    mutedColor: "#F2C7AA",
    accentColor: "#E9A1B0",
    isDark: true,
  },
];

export function CinematicHeroAndStory({
  onOrderNow,
}: {
  onOrderNow: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRotRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const lastDragPosRef = useRef({ x: 0, y: 0 });

  const [activeScene, setActiveScene] = useState(-1); // -1 = Hero, 0..6 = Scene 01..07
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setIsMobile(window.innerWidth < 768);
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      try {
        const canvas = document.createElement("canvas");
        const gl =
          canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
        if (!gl) setWebglReady(false);
      } catch {
        setWebglReady(false);
      }
    });

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (draggingRef.current) {
        const dx = e.clientX - lastDragPosRef.current.x;
        const dy = e.clientY - lastDragPosRef.current.y;
        dragRotRef.current.y += dx * 0.008;
        dragRotRef.current.x = Math.max(
          -0.6,
          Math.min(0.6, dragRotRef.current.x + dy * 0.005)
        );
        lastDragPosRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      if (isMobile) return;
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isMobile]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          scrollProgressRef.current = p;

          if (p < 0.11) {
            setActiveScene(-1);
          } else {
            const idx = Math.min(
              6,
              Math.floor(((p - 0.11) / 0.89) * SCENES.length)
            );
            setActiveScene(idx);
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const currentBg =
    activeScene === -1 ? "#241713" : SCENES[activeScene]?.bg || "#241713";
  const isDarkScene =
    activeScene === -1 ? true : Boolean(SCENES[activeScene]?.isDark);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const fallbackCake = (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="relative w-72 h-72 sm:w-96 sm:h-96">
        <Image
          src="/images/stack/cake-top.png"
          alt="Handcrafted 3D Cake"
          fill
          className="object-contain drop-shadow-[0_30px_45px_rgba(0,0,0,0.45)]"
          priority
        />
      </div>
    </div>
  );

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative w-full"
      style={{ height: "720vh" }}
    >
      {/* Sticky Full-Viewport 3D Cake Stage */}
      <div
        className="sticky top-0 h-screen w-full overflow-hidden transition-colors duration-700 ease-out"
        style={{ backgroundColor: currentBg }}
      >
        {/* Soft Cinematic Spotlight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isDarkScene
              ? "radial-gradient(circle at 50% 48%, rgba(242,199,170,0.22) 0%, rgba(36,23,19,0) 60%)"
              : "radial-gradient(circle at 50% 48%, rgba(255,249,241,0.55) 0%, rgba(255,244,230,0) 65%)",
          }}
        />

        {/* EXACT CENTRE 3D CAKE CANVAS (Interactive Drag-to-Rotate) */}
        <div
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            draggingRef.current = true;
            lastDragPosRef.current = { x: e.clientX, y: e.clientY };
          }}
        >
          {webglReady ? (
            <WebGLErrorBoundary fallback={fallbackCake}>
              <CakeExperience
                scrollProgressRef={scrollProgressRef}
                pointerRef={pointerRef}
                dragRotRef={dragRotRef}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                isDarkScene={isDarkScene}
              />
            </WebGLErrorBoundary>
          ) : (
            fallbackCake
          )}
        </div>

        {/* HERO OVERLAY — Framed Around the Center 3D Cake */}
        <div
          className={`relative z-10 max-w-7xl mx-auto h-full px-5 sm:px-8 lg:px-12 pt-24 pb-8 flex flex-col justify-between pointer-events-none transition-all duration-500 ${
            activeScene === -1
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-4"
          }`}
        >
          {/* Top-Left Brand Eyebrow */}
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-xs sm:max-w-sm">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4E6]/10 border border-[#F2C7AA]/30 text-[#F2C7AA] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5" />
                The Cakeist Hestia
              </span>
              <h1 className="mt-3 font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FFF4E6] leading-[1.03] tracking-tight uppercase drop-shadow-md">
                Every Cake Tells a Sweet Story
              </h1>
            </div>

            <p className="hidden md:block max-w-xs text-right text-sm text-[#F2C7AA]/90 leading-relaxed pt-2">
              Handcrafted happiness, freshly baked in Madurai. Drag the cake to
              rotate or scroll to experience its creation.
            </p>
          </div>

          {/* Bottom Controls Around Cake */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-auto">
            <div>
              <p className="md:hidden text-xs text-[#F2C7AA]/90 mb-3 max-w-xs">
                Handcrafted happiness, freshly baked in Madurai.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollTo("cakes")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFF4E6] text-[#241713] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#F2C7AA] transition-all shadow-lg"
                >
                  <span>EXPLORE CAKES</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("customise")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#F2C7AA]/45 bg-[#241713]/55 backdrop-blur-sm text-[#FFF4E6] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#FFF4E6]/10 transition-all"
                >
                  <span>CREATE YOUR CAKE</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollTo("experience")}
              className="hidden sm:inline-flex items-center gap-2.5 text-[#F2C7AA]/90 hover:text-[#FFF4E6] text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
            >
              <span className="w-6 h-9 rounded-full border border-[#F2C7AA]/50 flex items-start justify-center p-1">
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
              </span>
              <span>Scroll to experience</span>
            </button>
          </div>
        </div>

        {/* SCENES 01 - 07 EDITORIAL OVERLAYS (Framed Around Center Cake) */}
        {SCENES.map((scene, idx) => {
          const isActive = activeScene === idx;
          return (
            <div
              key={scene.id}
              className={`absolute inset-0 z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-10 flex flex-col justify-between pointer-events-none transition-all duration-500 ${
                isActive
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              {/* Top-Left Editorial Heading + Top-Right Description */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="max-w-md">
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.24em] mb-2"
                    style={{ color: scene.accentColor }}
                  >
                    {scene.eyebrow}
                  </p>
                  <h2
                    className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight uppercase"
                    style={{ color: scene.textColor }}
                  >
                    {scene.heading}
                  </h2>
                </div>

                <p
                  className="max-w-xs text-xs sm:text-sm md:text-right leading-relaxed md:pt-5"
                  style={{ color: scene.mutedColor }}
                >
                  {scene.subtitle}
                </p>
              </div>

              {/* Bottom CTA for Scene 07 */}
              {idx === 6 && isActive && (
                <div className="flex flex-wrap items-center gap-4 pointer-events-auto">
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
                    <span>ORDER YOUR CAKE.</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Minimal Scene Progress Dots */}
        <div className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-20 flex-col gap-2 pointer-events-none">
          {[-1, 0, 1, 2, 3, 4, 5, 6].map((i) => (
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
        style={{ top: "14%" }}
      />
    </section>
  );
}
