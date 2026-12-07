"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, ShoppingBag, Sparkles, Check } from "lucide-react";
import type { Product } from "@/types/database";
import { computeProductUnitPrice, formatINR } from "@/lib/utils";
import { useCart } from "@/components/cart/CartContext";
import { useToast } from "@/components/ui/ToastProvider";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
}: ProductDetailModalProps) {
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useToast();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    () => product?.sizes?.[0]?.label || "Standard"
  );
  const [selectedFlavour, setSelectedFlavour] = useState(
    () => product?.flavours?.[0]?.name || "Classic"
  );
  const [isEggless, setIsEggless] = useState(false);
  const [customMessage, setCustomMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/logo.png"];

  const unitPrice = computeProductUnitPrice(
    product,
    selectedSize,
    selectedFlavour,
    isEggless
  );
  const totalPrice = unitPrice * quantity;
  const maxMsgLen = product.customization_options?.max_message_length || 60;

  const handleAddToCart = () => {
    if (!product.is_available) {
      showToast("Sorry, this item is currently sold out.", "error");
      return;
    }

    addItem({
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      image_url: images[0],
      size: selectedSize,
      flavour: selectedFlavour,
      customization: {
        is_eggless: isEggless,
        custom_message: customMessage.trim(),
      },
      quantity,
      unit_price: unitPrice,
      is_available: product.is_available,
    });

    showToast(`Added ${quantity}x ${product.name} to cart!`);
    onClose();
    setIsCartOpen(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#5C352A]/45 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FFF7EB] border border-[#F7C8D8] shadow-2xl grid grid-cols-1 md:grid-cols-12"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 text-[#5C352A] hover:bg-[#FCE8EF] shadow-md"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Image Gallery */}
          <div className="md:col-span-5 bg-[#FCE8EF]/60 p-5 flex flex-col gap-3">
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white shadow-sm">
              <Image
                src={images[activeImageIdx] || images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
              {!product.is_available && (
                <div className="absolute inset-0 bg-[#5C352A]/40 flex items-center justify-center">
                  <span className="px-5 py-2 rounded-full bg-white text-[#5C352A] font-bold text-sm shadow">
                    Sold Out
                  </span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIdx === i
                        ? "border-[#5C352A] scale-105"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} ${i + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Customization Form */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col gap-5">
            <div>
              {product.category?.name && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#D9A08C] mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {product.category.name}
                </span>
              )}
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#5C352A]">
                {product.name}
              </h2>
              <p className="text-sm text-[#5C352A]/80 mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-2">
                  Select Weight / Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size.label;
                    return (
                      <button
                        key={size.label}
                        type="button"
                        onClick={() => setSelectedSize(size.label)}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                          active
                            ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                            : "bg-white text-[#5C352A] border-[#F7C8D8] hover:bg-[#FCE8EF]"
                        }`}
                      >
                        {size.label}
                        {size.price_delta > 0 && ` (+₹${size.price_delta})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Flavours */}
            {product.flavours && product.flavours.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-2">
                  Choose Flavour
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.flavours.map((flv) => {
                    const active = selectedFlavour === flv.name;
                    return (
                      <button
                        key={flv.name}
                        type="button"
                        onClick={() => setSelectedFlavour(flv.name)}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                          active
                            ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                            : "bg-white text-[#5C352A] border-[#F7C8D8] hover:bg-[#FCE8EF]"
                        }`}
                      >
                        {flv.name}
                        {flv.price_delta > 0 && ` (+₹${flv.price_delta})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Egg / Eggless Toggle */}
            {product.customization_options?.allow_eggless && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-2">
                  Dietary Preference
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEggless(false)}
                    className={`flex-1 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold border flex items-center justify-center gap-2 transition-all ${
                      !isEggless
                        ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                        : "bg-white text-[#5C352A] border-[#F7C8D8]"
                    }`}
                  >
                    {!isEggless && <Check className="w-4 h-4" />}
                    Regular (With Egg)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEggless(true)}
                    className={`flex-1 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold border flex items-center justify-center gap-2 transition-all ${
                      isEggless
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#5C352A] border-[#F7C8D8]"
                    }`}
                  >
                    {isEggless && <Check className="w-4 h-4" />}
                    100% Eggless
                    {product.customization_options.eggless_price_delta > 0 &&
                      ` (+₹${product.customization_options.eggless_price_delta})`}
                  </button>
                </div>
              </div>
            )}

            {/* Custom Cake Message */}
            {product.customization_options?.allow_custom_message && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#5C352A]/75">
                    Message on Cake (Optional)
                  </label>
                  <span className="text-[11px] text-[#5C352A]/55">
                    {customMessage.length}/{maxMsgLen}
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={maxMsgLen}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="e.g. Happy Birthday Ananya!"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                />
              </div>
            )}

            {/* Quantity & Add to Cart Footer */}
            <div className="pt-4 border-t border-[#F7C8D8]/70 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mt-auto">
              <div className="flex items-center justify-between sm:justify-start gap-4">
                <div className="inline-flex items-center rounded-full bg-white border border-[#F7C8D8] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 rounded-full hover:bg-[#FCE8EF] text-[#5C352A]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-bold text-sm text-[#5C352A]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 rounded-full hover:bg-[#FCE8EF] text-[#5C352A]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <span className="block text-[11px] text-[#5C352A]/60 font-medium">
                    Total Price
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#5C352A]">
                    {formatINR(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!product.is_available}
                onClick={handleAddToCart}
                className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm transition-all ${
                  product.is_available
                    ? "bg-[#5C352A] text-[#FFF7EB] hover:bg-[#46271e] shadow-lg shadow-[#5C352A]/20"
                    : "bg-stone-200 text-stone-500 cursor-not-allowed"
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {product.is_available ? "Add to Cart" : "Currently Sold Out"}
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
