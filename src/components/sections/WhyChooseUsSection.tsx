"use client";

import React from "react";
import { motion } from "framer-motion";
import { Flame, Heart, Palette, Sparkles } from "lucide-react";

const FEATURES = [
  {
    icon: <Flame className="w-6 h-6 text-[#D9A08C]" />,
    title: "Freshly Baked",
    desc: "Every cake is prepared fresh to order — never frozen or store-bought.",
  },
  {
    icon: <Heart className="w-6 h-6 text-rose-500" />,
    title: "Homemade Love",
    desc: "Made with care, pure farm butter, and high-quality Belgian chocolate.",
  },
  {
    icon: <Palette className="w-6 h-6 text-[#D9A08C]" />,
    title: "Custom Designs",
    desc: "Cakes designed around your special moments, themes, and favourite flavours.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-[#D9A08C]" />,
    title: "Made to Order",
    desc: "Personal attention to every detail from Sasmitha's Madurai home kitchen.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="py-16 sm:py-20 bg-[#FFF7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="font-script text-3xl text-[#D9A08C] mb-1">
            The Cakeist Promise
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#5C352A]">
            Why Choose The Cakeist Hestia
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feat, idx) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -6 }}
              className="rounded-3xl bg-white p-6 border border-[#F7C8D8] shadow-sm hover:shadow-xl hover:shadow-[#D9A08C]/15 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FCE8EF] flex items-center justify-center mb-4">
                {feat.icon}
              </div>
              <h3 className="font-serif text-xl font-bold text-[#5C352A] mb-2">
                {feat.title}
              </h3>
              <p className="text-sm text-[#5C352A]/75 leading-relaxed">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
