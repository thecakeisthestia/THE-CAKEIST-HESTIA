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

  const defaultStory = [
    "Hi, I'm Sasmitha! I'm an engineering student with a big passion for baking. What started as a small love for creating desserts has grown into a beautiful journey of making handmade cakes for life's sweetest moments.",
    "At The Cakeist Hestia, every cake is created with creativity, patience and love.",
  ];
  const paragraphs = (about.story || "").trim()
    ? (about.story || "").split(/\n\s*\n/).filter(Boolean)
    : defaultStory;

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-24 sm:py-32 bg-[#FFF9F1] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Baker Portrait */}
          <div className="lg:col-span-5 about-reveal">
            <div className="relative max-w-md mx-auto">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#F2C7AA]/60 via-[#E9A1B0]/30 to-[#C47B45]/25 blur-xl opacity-80"
              />
              <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden border-2 border-[#C47B45]/30 shadow-2xl bg-[#FFF4E6]">
                <Image
                  src={about.baker_image_url || "/images/logo.png"}
                  alt={`${about.baker_name || "Sasmitha"} — Home Baker`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className={
                    about.baker_image_url
                      ? "object-cover"
                      : "object-contain p-10 bg-[#FFF4E6]"
                  }
                />
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-5 -right-3 sm:right-4 bg-[#241713] text-[#FFF4E6] rounded-2xl px-5 py-3.5 shadow-xl border border-[#C47B45]/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C47B45]/20 flex items-center justify-center text-[#E9A1B0]">
                  <Heart className="w-5 h-5 fill-[#E9A1B0]" />
                </div>
                <div>
                  <p className="font-serif font-bold text-sm text-[#FFF4E6]">
                    {about.baker_name || "Sasmitha"}
                  </p>
                  <p className="text-xs text-[#F2C7AA]">
                    {about.baker_role || "Engineering Student & Home Baker"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Story Copy */}
          <div className="lg:col-span-7">
            <p className="about-reveal font-script text-3xl text-[#C47B45] mb-2">
              Our Story · Meet Sasmitha
            </p>
            <h2 className="about-reveal font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-[#382018] mb-6 leading-[1.05] uppercase tracking-tight">
              THE HANDS BEHIND THE HAPPINESS.
            </h2>

            <div className="about-reveal space-y-4 text-[#382018]/85 text-base sm:text-lg leading-relaxed mb-8">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="about-reveal grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#FFF4E6] p-5 border border-[#C47B45]/20 shadow-sm">
                <Sparkles className="w-5 h-5 text-[#C47B45] mb-2.5" />
                <h3 className="font-serif font-bold text-sm text-[#382018] uppercase tracking-wide">
                  Freshly Baked
                </h3>
                <p className="text-xs text-[#382018]/75 mt-1.5 leading-relaxed">
                  Zero preservatives. Every cake is baked fresh only after you
                  order.
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF4E6] p-5 border border-[#C47B45]/20 shadow-sm">
                <Award className="w-5 h-5 text-[#C47B45] mb-2.5" />
                <h3 className="font-serif font-bold text-sm text-[#382018] uppercase tracking-wide">
                  Premium Quality
                </h3>
                <p className="text-xs text-[#382018]/75 mt-1.5 leading-relaxed">
                  Pure butter, Belgian couverture chocolate &amp; hand-piped
                  creams.
                </p>
              </div>
              <a
                href={buildGoogleMapsUrl(
                  contact.location ||
                    "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-[#FFF4E6] p-5 border border-[#C47B45]/20 shadow-sm hover:border-[#C47B45] transition-colors block"
              >
                <MapPin className="w-5 h-5 text-[#C47B45] mb-2.5" />
                <h3 className="font-serif font-bold text-sm text-[#382018] uppercase tracking-wide">
                  Madurai Studio →
                </h3>
                <p className="text-xs text-[#382018]/75 mt-1.5 line-clamp-2 leading-relaxed">
                  {contact.location ||
                    "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009"}
                </p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
