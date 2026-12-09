"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = [
  {
    id: "stack-1",
    eyebrow: "THE CAKEIST HESTIA EDITORIAL",
    title: "MADE TO MELT.",
    body: "Handcrafted homemade cakes baked fresh in Madurai with pure farm butter, Madagascar vanilla, and silky ganache.",
    cta: "EXPLORE CAKES",
    href: "#cakes",
    bg: "#FFF7EB",
    text: "#54372F",
    btnBg: "#54372F",
    btnText: "#FFF7EB",
  },
  {
    id: "stack-2",
    eyebrow: "54% BELGIAN COUVERTURE",
    title: "DARK AT HEART.",
    body: "Rich layers of Belgian chocolate and roasted almonds folded into warm sponge for an unforgettable melt.",
    cta: "SEE FLAVOURS",
    href: "#cakes",
    bg: "#54372F",
    text: "#FFF7EB",
    btnBg: "#F7C8D8",
    btnText: "#54372F",
  },
  {
    id: "stack-3",
    eyebrow: "SMALL-BATCH PATISSERIE",
    title: "WHIPPED TO PERFECTION.",
    body: "Velvety buttercream piped fresh to order — light, balanced sweetness, and zero artificial preservatives.",
    cta: "CUSTOMISE YOURS",
    href: "#customise",
    bg: "#C88A55",
    text: "#FFF7EB",
    btnBg: "#54372F",
    btnText: "#FFF7EB",
  },
  {
    id: "stack-4",
    eyebrow: "LAYER BY LAYER",
    title: "THE PERFECT STACK.",
    body: "Every tier is balanced for texture — soft crumb, rich ganache drip, and delicate cream swirls.",
    cta: "VIEW GALLERY",
    href: "#gallery",
    bg: "#FFF7EB",
    text: "#54372F",
    btnBg: "#54372F",
    btnText: "#FFF7EB",
  },
  {
    id: "stack-5",
    eyebrow: "PURE INDULGENCE",
    title: "FEEL THE MELT.",
    body: "Warm chocolate meets chilled mascarpone cream — crafted to make every birthday and milestone magical.",
    cta: "ORDER NOW",
    href: "#cakes",
    bg: "#54372F",
    text: "#FFF7EB",
    btnBg: "#F7C8D8",
    btnText: "#54372F",
  },
  {
    id: "stack-6",
    eyebrow: "HANDMADE IN MADURAI",
    title: "IMPOSSIBLE TO RESIST.",
    body: "Freshly plated and delivered across Madurai or ready for pickup from Theppakulam.",
    cta: "ORDER ON WHATSAPP",
    href: "#customise",
    bg: "#FFF7EB",
    text: "#54372F",
    btnBg: "#54372F",
    btnText: "#FFF7EB",
    isFinal: true,
  },
];

export function CakeStackShowcase() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const baseLayerRef = useRef<HTMLDivElement>(null);
  const chocLayerRef = useRef<HTMLDivElement>(null);
  const topLayerRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
        },
      });

      // Stage 1 -> 2: Base cake settles lower; Chocolate/almond layer drops from above
      tl.to(baseLayerRef.current, { y: 42, scale: 0.94, rotate: -3, duration: 1 }, 0.5);
      tl.fromTo(
        chocLayerRef.current,
        { y: -260, opacity: 0, scale: 0.78, rotate: 8 },
        { y: -12, opacity: 1, scale: 0.88, rotate: 0, duration: 1.2, ease: "power2.out" },
        0.7
      );

      // Stage 2 -> 3: Top truffle drip cake drops in from top
      tl.fromTo(
        topLayerRef.current,
        { y: -320, opacity: 0, scale: 0.85, rotate: -6 },
        { y: -68, opacity: 1, scale: 0.92, rotate: 0, duration: 1.3, ease: "power2.out" },
        1.9
      );

      // Stage 3 -> 4: Perfect stack compression & gentle float
      tl.to(topLayerRef.current, { y: -48, scale: 0.95, duration: 1.0 }, 3.2);
      tl.to(chocLayerRef.current, { y: 4, scale: 0.9, duration: 1.0 }, 3.2);

      // Stage 4 -> 5: "Feel the melt" squish
      tl.to(topLayerRef.current, { y: -34, scaleY: 0.94, duration: 1.0 }, 4.2);
      tl.to(baseLayerRef.current, { y: 48, scaleY: 0.95, duration: 1.0 }, 4.2);

      // Stage 5 -> 6: Porcelain plate rises beneath & circular stamp appears
      tl.fromTo(
        plateRef.current,
        { y: 120, opacity: 0, scale: 0.85 },
        { y: 88, opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" },
        4.9
      );
      tl.fromTo(
        stampRef.current,
        { opacity: 0, rotate: -30, scale: 0.85 },
        { opacity: 1, rotate: 0, scale: 1, duration: 1.0 },
        5.1
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      {/* Sticky Right-Side Cutout Stacking Stage (Desktop & Tablet) */}
      <div className="pointer-events-none sticky top-0 h-screen z-20 hidden md:flex items-center">
        <div className="max-w-7xl mx-auto px-8 lg:px-12 w-full grid grid-cols-12">
          <div className="col-span-6" />
          <div className="col-span-6 relative h-[440px] flex items-center justify-center">
            {/* Porcelain Plate (appears in final section) */}
            <div
              ref={plateRef}
              style={{ opacity: 0 }}
              className="absolute w-[380px] h-16 rounded-[100%] bg-gradient-to-b from-[#FFFFFF] via-[#F3EDE4] to-[#D6CFC5] border-2 border-[#E5DDD2] shadow-2xl"
            />

            {/* Layer 1: Base Cake Cutout */}
            <div
              ref={baseLayerRef}
              className="relative z-10 w-[300px] h-[300px] will-change-transform"
            >
              <Image
                src="/images/stack/cake-base.png"
                alt="Homemade Vanilla Buttercream Cake"
                fill
                sizes="300px"
                className="object-contain drop-shadow-[0_22px_25px_rgba(0,0,0,0.28)]"
              />
            </div>

            {/* Layer 2: White Chocolate & Almond Layer */}
            <div
              ref={chocLayerRef}
              style={{ opacity: 0 }}
              className="absolute z-20 w-[230px] h-[230px] will-change-transform"
            >
              <Image
                src="/images/stack/chocolate-slab.png"
                alt="Belgian Chocolate & Almond Layer"
                fill
                sizes="230px"
                className="object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.3)]"
              />
            </div>

            {/* Layer 3: Top Chocolate Truffle Drip Cake */}
            <div
              ref={topLayerRef}
              style={{ opacity: 0 }}
              className="absolute z-30 w-[290px] h-[290px] will-change-transform"
            >
              <Image
                src="/images/stack/cake-top.png"
                alt="Belgian Dark Truffle Cake Top"
                fill
                sizes="290px"
                className="object-contain drop-shadow-[0_22px_24px_rgba(0,0,0,0.32)]"
              />
            </div>

            {/* Curved Circular Stamp in Final Section */}
            <div
              ref={stampRef}
              style={{ opacity: 0 }}
              className="absolute -right-2 top-8 w-36 h-36 flex items-center justify-center"
            >
              <svg viewBox="0 0 140 140" className="w-full h-full animate-spin [animation-duration:22s]">
                <defs>
                  <path
                    id="cakeistCirclePath"
                    d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                  />
                </defs>
                <text
                  fill="#54372F"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="2.8"
                >
                  <textPath href="#cakeistCirclePath">
                    HANDMADE IN MADURAI • THE CAKEIST HESTIA •
                  </textPath>
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Color-Shifting Editorial Sections */}
      <div className="md:-mt-[100vh] relative z-10">
        {SECTIONS.map((sec) => (
          <section
            key={sec.id}
            style={{ backgroundColor: sec.bg, color: sec.text }}
            className="min-h-[82vh] md:min-h-screen flex items-center py-16 transition-colors duration-500"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-6 space-y-5">
                <p className="text-[11px] font-bold tracking-[0.22em] uppercase opacity-75">
                  {sec.eyebrow}
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.04] tracking-tight uppercase">
                  {sec.title}
                </h2>
                <p className="text-sm sm:text-base opacity-85 max-w-md leading-relaxed">
                  {sec.body}
                </p>
                <a
                  href={sec.href}
                  style={{ backgroundColor: sec.btnBg, color: sec.btnText }}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-xs font-bold tracking-wider uppercase shadow-lg hover:scale-105 transition-transform"
                >
                  <span>{sec.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Mobile visual fallback (zero lag) */}
              <div className="md:hidden flex justify-center">
                <div className="relative w-64 h-64">
                  <Image
                    src={
                      sec.id === "stack-2"
                        ? "/images/stack/chocolate-slab.png"
                        : sec.id === "stack-3" || sec.id === "stack-6"
                        ? "/images/stack/cake-top.png"
                        : "/images/stack/cake-base.png"
                    }
                    alt={sec.title}
                    fill
                    sizes="256px"
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
