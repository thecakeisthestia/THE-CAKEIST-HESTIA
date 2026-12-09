"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Play, Camera, ArrowRight } from "lucide-react";
import type { GalleryItem } from "@/types/database";

const GALLERY_CATEGORIES = [
  "All",
  "Birthday Cakes",
  "Custom Cakes",
  "Cupcakes",
  "Brownies",
  "Desserts",
  "Cake Decoration Videos",
];

interface GallerySectionProps {
  items: GalleryItem[];
  maxItems?: number;
  showFullGalleryLink?: boolean;
}

export function GallerySection({
  items,
  maxItems,
  showFullGalleryLink = false,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter(
      (i) => i.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [items, activeCategory]);

  const displayed = useMemo(() => {
    if (!maxItems) return filtered;
    return filtered.slice(0, maxItems);
  }, [filtered, maxItems]);

  return (
    <section id="gallery" className="py-24 sm:py-32 bg-[#FFF4E6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="font-script text-3xl text-[#C47B45] mb-2">
            Sweet Moments
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#382018] mb-3 uppercase tracking-tight">
            OUR CAKE GALLERY.
          </h2>
          <p className="text-sm sm:text-base text-[#382018]/75">
            A peek into our custom creations, delicate piping, and celebration
            centerpieces.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-3 mb-10">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                activeCategory === cat
                  ? "bg-[#5C352A] text-[#FFF7EB] shadow"
                  : "bg-white text-[#5C352A] border border-[#F7C8D8] hover:bg-[#FCE8EF]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {displayed.length === 0 ? (
          <div className="rounded-3xl bg-[#FCE8EF]/55 border border-[#F7C8D8] p-12 text-center">
            <Camera className="w-10 h-10 text-[#D9A08C] mx-auto mb-3" />
            <p className="font-serif text-xl font-semibold text-[#5C352A]">
              Gallery Photos &amp; Videos Coming Soon
            </p>
            <p className="text-sm text-[#5C352A]/70 mt-1">
              Upload cake photos and decoration reels from the Owner Admin
              Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayed.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -4 }}
                onClick={() => setLightboxItem(item)}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-[#FCE8EF] border border-[#F7C8D8]/70 shadow-sm text-left"
              >
                {item.media_type === "video" ? (
                  <div className="relative w-full h-full bg-[#5C352A]/10 flex items-center justify-center">
                    <video
                      src={item.image_url}
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[#5C352A]/25 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-white/90 text-[#5C352A] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>
                ) : (
                  <Image
                    src={item.image_url}
                    alt={item.caption || item.category}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#5C352A]/80 via-[#5C352A]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs font-medium text-white line-clamp-2">
                    {item.caption || item.category}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        )}

        {showFullGalleryLink && (
          <div className="mt-10 text-center">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm shadow-lg shadow-[#5C352A]/15 hover:bg-[#482920] transition-all hover:scale-105"
            >
              <span>
                View All Photos &amp; Videos ({items.length})
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxItem(null)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="relative z-10 max-w-3xl w-full rounded-3xl overflow-hidden bg-[#FFF7EB] border border-[#F7C8D8] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/90 text-[#5C352A] shadow"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative w-full max-h-[75vh] aspect-square sm:aspect-[4/3] bg-black flex items-center justify-center">
                {lightboxItem.media_type === "video" ? (
                  <video
                    src={lightboxItem.image_url}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Image
                    src={lightboxItem.image_url}
                    alt={lightboxItem.caption || lightboxItem.category}
                    fill
                    sizes="90vw"
                    className="object-contain"
                  />
                )}
              </div>

              {(lightboxItem.caption || lightboxItem.category) && (
                <div className="p-4 sm:p-5 bg-[#FFF7EB] flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-[#5C352A]">
                    {lightboxItem.caption}
                  </p>
                  <span className="shrink-0 px-3 py-1 rounded-full bg-[#FCE8EF] text-xs font-semibold text-[#5C352A]">
                    {lightboxItem.category}
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
