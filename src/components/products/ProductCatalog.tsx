"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, ShoppingBag, Eye, Sparkles, SlidersHorizontal, ArrowRight } from "lucide-react";
import type { Category, Product } from "@/types/database";
import { computeProductUnitPrice, formatINR } from "@/lib/utils";
import { useCart } from "@/components/cart/CartContext";
import { useToast } from "@/components/ui/ToastProvider";

interface ProductCatalogProps {
  products: Product[];
  categories: Category[];
  onSelectProduct: (product: Product) => void;
  maxItems?: number;
  showFullMenuLink?: boolean;
}

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export function ProductCatalog({
  products,
  categories,
  onSelectProduct,
  maxItems,
  showFullMenuLink = false,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const { addItem } = useCart();
  const { showToast } = useToast();

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (!p.is_active) return false;
      const matchesCat =
        selectedCategory === "all" || p.category_id === selectedCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.category?.name || "").toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => Number(a.base_price) - Number(b.base_price));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => Number(b.base_price) - Number(a.base_price));
    } else if (sortBy === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } else {
      sorted.sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return a.sort_order - b.sort_order;
      });
    }

    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(() => {
    if (!maxItems) return filteredProducts;
    return filteredProducts.slice(0, maxItems);
  }, [filteredProducts, maxItems]);

  const handleQuickAdd = (product: Product) => {
    if (!product.is_available) {
      showToast("This cake is currently sold out.", "error");
      return;
    }

    const defaultSize = product.sizes?.[0]?.label || "Standard";
    const defaultFlavour = product.flavours?.[0]?.name || "Classic";
    const unitPrice = computeProductUnitPrice(
      product,
      defaultSize,
      defaultFlavour,
      false
    );

    addItem({
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      image_url: product.images?.[0] || "/images/logo.png",
      size: defaultSize,
      flavour: defaultFlavour,
      customization: {
        is_eggless: false,
        custom_message: "",
      },
      quantity: 1,
      unit_price: unitPrice,
      is_available: product.is_available,
    });

    showToast(`${product.name} added to your cart!`);
  };

  return (
    <section
      id="cakes"
      className="py-20 sm:py-24 bg-gradient-to-b from-[#FFE8F0] via-[#FFDCE8]/65 to-[#FFE8F0] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="font-script text-3xl text-[#D9A08C] mb-1">
            Fresh From Our Oven
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5C352A] mb-4">
            Our Signature Cakes &amp; Treats
          </h2>
          <p className="text-[#5C352A]/75 text-sm sm:text-base">
            Every creation is handcrafted to order in Madurai using pure
            ingredients, rich Belgian chocolate, and delicate buttercream.
          </p>
        </motion.div>

        {/* MADE TO CELEBRATE — 3D Hover-Tilt Baby Pink Category Cards */}
        {categories.length > 0 && (
          <div className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-[#5C352A] uppercase">
                Made to Celebrate!
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="text-xs font-semibold text-[#D9A08C] hover:text-[#5C352A] transition-colors"
              >
                View All →
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5 sm:gap-6">
              {categories.slice(0, 5).map((cat, idx) => {
                const catProduct = products.find(
                  (p) => p.category_id === cat.id && p.images?.[0]
                );
                const fallbackProduct = products[idx % Math.max(1, products.length)];
                const previewImg =
                  cat.image_url ||
                  catProduct?.images?.[0] ||
                  fallbackProduct?.images?.[0] ||
                  "/images/logo.png";
                const isSelected = selectedCategory === cat.id;

                const tileBgPalette = [
                  "bg-[#FFD6E5]",
                  "bg-[#FCE8EF]",
                  "bg-[#F7C8D8]",
                  "bg-[#FFE3EE]",
                  "bg-[#FAD2E1]",
                ];
                const tileBg = tileBgPalette[idx % tileBgPalette.length];

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(isSelected ? "all" : cat.id)
                    }
                    className="group flex flex-col items-center text-center focus:outline-none pt-4"
                  >
                    {/* 3D Perspective Stage */}
                    <div
                      style={{ perspective: "750px" }}
                      className="relative w-full aspect-square flex items-center justify-center"
                    >
                      {/* Tilting Baby-Pink Platform */}
                      <div
                        className={`absolute inset-2 rounded-3xl ${tileBg} transition-all duration-500 ease-out origin-bottom shadow-sm ${
                          isSelected
                            ? "bg-[#F7C8D8] ring-2 ring-[#5C352A] [transform:rotateX(52deg)_scale(0.95)] shadow-lg shadow-[#F7C8D8]/60"
                            : "group-hover:bg-[#F7C8D8] group-hover:[transform:rotateX(52deg)_scale(0.95)] group-hover:shadow-lg group-hover:shadow-[#F7C8D8]/60"
                        }`}
                      />

                      {/* Floating 3D Cutout Cake Pop-Out */}
                      <div
                        className={`relative z-10 w-[84%] h-[84%] transition-all duration-500 ease-out ${
                          isSelected
                            ? "-translate-y-4 scale-112"
                            : "group-hover:-translate-y-4 group-hover:scale-112"
                        }`}
                      >
                        <Image
                          src={previewImg}
                          alt={cat.name}
                          fill
                          sizes="(max-width: 640px) 45vw, 20vw"
                          className="object-contain pointer-events-none"
                        />
                      </div>
                    </div>

                    <span
                      className={`mt-2 font-serif text-sm sm:text-base font-semibold transition-colors ${
                        isSelected
                          ? "text-[#5C352A] underline decoration-[#D9A08C] decoration-2 underline-offset-4"
                          : "text-[#5C352A]/85 group-hover:text-[#5C352A]"
                      }`}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search & Sort Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-7">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#5C352A]/50 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search birthday cakes, brownies, cupcakes..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#F7C8D8] text-sm text-[#5C352A] placeholder:text-[#5C352A]/45 focus:outline-none focus:ring-2 focus:ring-[#D9A08C] shadow-sm"
            />
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto">
            <SlidersHorizontal className="w-4 h-4 text-[#D9A08C]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-4 py-2.5 rounded-full bg-white border border-[#F7C8D8] text-sm font-medium text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C] shadow-sm"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Creations</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 mb-10 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              selectedCategory === "all"
                ? "bg-[#5C352A] text-[#FFF7EB] shadow-md"
                : "bg-white text-[#5C352A] border border-[#F7C8D8] hover:bg-[#FCE8EF]"
            }`}
          >
            All Creations
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                selectedCategory === cat.id
                  ? "bg-[#5C352A] text-[#FFF7EB] shadow-md"
                  : "bg-white text-[#5C352A] border border-[#F7C8D8] hover:bg-[#FCE8EF]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-white/80 border border-[#F7C8D8] p-12 text-center shadow-sm">
            <Sparkles className="w-10 h-10 text-[#D9A08C] mx-auto mb-3" />
            <h3 className="font-serif text-2xl font-semibold text-[#5C352A] mb-2">
              {products.length === 0
                ? "Our Menu Is Being Freshly Updated"
                : "No Matching Cakes Found"}
            </h3>
            <p className="text-sm text-[#5C352A]/70 max-w-md mx-auto">
              {products.length === 0
                ? "Connect Supabase and add products from the Owner Admin Dashboard (/admin) to display your menu here."
                : "Try clearing your search or selecting a different category."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedProducts.map((product, index) => (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 26, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
                whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
                style={{ transformPerspective: 1000 }}
                className="group rounded-3xl bg-white border border-[#F7C8D8]/80 shadow-sm hover:shadow-2xl hover:shadow-[#D9A08C]/25 transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Image Container (3D Floating Cutout Stage) */}
                <div
                  onClick={() => onSelectProduct(product)}
                  className="relative h-64 w-full overflow-hidden bg-gradient-to-b from-[#FFF7EB] via-[#FCE8EF]/70 to-[#F7C8D8]/30 cursor-pointer flex items-center justify-center p-5"
                >
                  <Image
                    src={product.images?.[0] || "/images/logo.png"}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain p-4 group-hover:scale-110 group-hover:-translate-y-1.5 transition-all duration-500"
                  />

                  {/* Badges */}
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                    {product.is_featured && (
                      <span className="px-3 py-1 rounded-full bg-[#FFF7EB]/95 text-[#5C352A] text-[11px] font-semibold border border-[#D9A08C]/40 shadow-sm">
                        ✨ Bestseller
                      </span>
                    )}
                    {product.category?.name && (
                      <span className="px-3 py-1 rounded-full bg-[#FCE8EF]/95 text-[#5C352A] text-[11px] font-medium shadow-sm">
                        {product.category.name}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[#5C352A] text-[11px] font-bold shadow">
                      360° 3D View
                    </span>
                  </div>

                  <div className="absolute top-3.5 right-3.5">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                        product.is_available
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-rose-100 text-rose-800 border border-rose-200"
                      }`}
                    >
                      {product.is_available ? "Available" : "Sold Out"}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3
                      onClick={() => onSelectProduct(product)}
                      className="font-serif text-xl font-bold text-[#5C352A] group-hover:text-[#D9A08C] transition-colors cursor-pointer line-clamp-1"
                    >
                      {product.name}
                    </h3>
                  </div>

                  <p className="text-sm text-[#5C352A]/75 line-clamp-2 mb-5 flex-1 leading-relaxed">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#FCE8EF]">
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-[#5C352A]/55 font-semibold">
                        Starting at
                      </span>
                      <span className="font-serif text-2xl font-bold text-[#5C352A]">
                        {formatINR(Number(product.base_price))}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="p-2.5 rounded-full bg-[#FCE8EF] text-[#5C352A] hover:bg-[#F7C8D8] transition-colors"
                        title="View Details & Customize"
                        aria-label={`View details for ${product.name}`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={!product.is_available}
                        onClick={() => handleQuickAdd(product)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                          product.is_available
                            ? "bg-[#5C352A] text-[#FFF7EB] hover:bg-[#47281f] shadow-sm"
                            : "bg-stone-200 text-stone-500 cursor-not-allowed"
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>
                          {product.is_available ? "Add" : "Sold Out"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {showFullMenuLink && (
          <div className="mt-12 text-center">
            <Link
              href="/cakes"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm shadow-lg shadow-[#5C352A]/15 hover:bg-[#482920] transition-all hover:scale-105"
            >
              <span>View All Cakes &amp; Full Menu ({products.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
