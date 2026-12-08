"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Heart, Award, Sparkles, MapPin } from "lucide-react";
import type { AboutSettings, ContactSettings } from "@/types/database";
import { buildGoogleMapsUrl } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  about: AboutSettings;
  contact: ContactSettings;
}

export function AboutSection({ about, contact }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(".about-reveal", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const paragraphs = (about.story || "").split(/\n\s*\n/).filter(Boolean);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-20 sm:py-28 bg-gradient-to-b from-[#FFE8F0] via-[#FFDCE8]/75 to-[#FFE8F0] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Baker Portrait */}
          <div className="lg:col-span-5 about-reveal">
            <div className="relative max-w-md mx-auto">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#F7C8D8] via-[#FCE8EF] to-[#D9A08C]/40 blur-lg opacity-75"
              />
              <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden border-4 border-white shadow-2xl bg-[#FCE8EF]">
                <Image
                  src={about.baker_image_url || "/images/logo.png"}
                  alt={`${about.baker_name || "Sasmitha"} — Home Baker`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className={
                    about.baker_image_url
                      ? "object-cover"
                      : "object-contain p-10 bg-[#FFF7EB]"
                  }
                />
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-5 -right-3 sm:right-4 bg-white/95 backdrop-blur-md rounded-2xl px-5 py-3.5 shadow-xl border border-[#F7C8D8] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FCE8EF] flex items-center justify-center text-[#D9A08C]">
                  <Heart className="w-5 h-5 fill-[#F7C8D8]" />
                </div>
                <div>
                  <p className="font-serif font-bold text-sm text-[#5C352A]">
                    {about.baker_name || "Sasmitha"}
                  </p>
                  <p className="text-xs text-[#5C352A]/70">
                    {about.baker_role || "Engineering Student & Home Baker"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Story Copy */}
          <div className="lg:col-span-7">
            <p className="about-reveal font-script text-3xl text-[#D9A08C] mb-1">
              Meet the Baker
            </p>
            <h2 className="about-reveal font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5C352A] mb-6 leading-tight">
              {about.heading || "Made with Love, Baked with Passion."}
            </h2>

            <div className="about-reveal space-y-4 text-[#5C352A]/85 text-base leading-relaxed mb-8">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="about-reveal grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white p-4 border border-[#F7C8D8]/80 shadow-sm">
                <Sparkles className="w-5 h-5 text-[#D9A08C] mb-2" />
                <h3 className="font-serif font-bold text-sm text-[#5C352A]">
                  Freshly Baked
                </h3>
                <p className="text-xs text-[#5C352A]/70 mt-1">
                  Zero preservatives. Every cake is baked fresh only after you
                  order.
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 border border-[#F7C8D8]/80 shadow-sm">
                <Award className="w-5 h-5 text-[#D9A08C] mb-2" />
                <h3 className="font-serif font-bold text-sm text-[#5C352A]">
                  Premium Quality
                </h3>
                <p className="text-xs text-[#5C352A]/70 mt-1">
                  Pure butter, Belgian couverture chocolate &amp; hand-piped
                  creams.
                </p>
              </div>
              <a
                href={buildGoogleMapsUrl(
                  contact.location ||
                    "186, Marudhu Pandiyar Nagar, 7th Street, Road, Theppakulam, Chinna Anuppanadi, Madurai, Tamil Nadu 625020"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-white p-4 border border-[#F7C8D8]/80 shadow-sm hover:bg-[#FCE8EF]/40 transition-colors block"
              >
                <MapPin className="w-5 h-5 text-[#D9A08C] mb-2" />
                <h3 className="font-serif font-bold text-sm text-[#5C352A]">
                  Madurai Local (Maps →)
                </h3>
                <p className="text-xs text-[#5C352A]/70 mt-1 line-clamp-2">
                  {contact.location ||
                    "186, Marudhu Pandiyar Nagar, 7th Street, Road, Theppakulam, Chinna Anuppanadi, Madurai, Tamil Nadu 625020"}
                </p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
