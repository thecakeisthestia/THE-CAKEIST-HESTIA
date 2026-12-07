"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Edit3,
  Check,
} from "lucide-react";
import { useCart } from "./CartContext";
import { formatINR } from "@/lib/utils";
import type { BusinessSettings } from "@/types/database";
import { useToast } from "@/components/ui/ToastProvider";

interface CartDrawerProps {
  business: BusinessSettings;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  business,
  onProceedToCheckout,
}: CartDrawerProps) {
  const {
    items,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    removeItem,
    updateQuantity,
    updateCustomization,
  } = useCart();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState("");
  const [editEggless, setEditEggless] = useState(false);

  const hasSoldOutItem = items.some((i) => !i.is_available);
  const freeThreshold = Number(business.free_delivery_threshold || 0);
  const baseDelivery = Number(business.delivery_charge || 0);
  const deliveryCharge =
    items.length === 0
      ? 0
      : freeThreshold > 0 && subtotal >= freeThreshold
      ? 0
      : baseDelivery;
  const total = subtotal + deliveryCharge;

  const startEditing = (
    id: string,
    msg: string,
    eggless: boolean
  ) => {
    setEditingId(id);
    setEditMessage(msg);
    setEditEggless(eggless);
  };

  const saveEditing = (id: string) => {
    updateCustomization(id, {
      custom_message: editMessage.trim(),
      is_eggless: editEggless,
    });
    setEditingId(null);
    showToast("Customization updated!");
  };

  const handleCheckout = () => {
    if (hasSoldOutItem) {
      showToast("Please remove sold-out items before checkout.", "error");
      return;
    }
    if (!business.is_accepting_orders) {
      showToast(
        business.unavailable_message ||
          "We are temporarily not accepting orders.",
        "error"
      );
      return;
    }
    if (subtotal < Number(business.minimum_order_amount || 0)) {
      showToast(
        `Minimum order amount is ₹${business.minimum_order_amount}.`,
        "error"
      );
      return;
    }
    setIsCartOpen(false);
    onProceedToCheckout();
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[85] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-[#5C352A]/40 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative z-10 w-full max-w-md bg-[#FFF7EB] h-full shadow-2xl flex flex-col border-l border-[#F7C8D8]"
          >
            {/* Header */}
            <div className="p-5 border-b border-[#F7C8D8] flex items-center justify-between bg-white/80">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#5C352A]" />
                <h2 className="font-serif text-xl font-bold text-[#5C352A]">
                  Your Sweet Cart
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="p-2 rounded-full hover:bg-[#FCE8EF] text-[#5C352A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-20 h-20 rounded-full bg-[#FCE8EF] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-9 h-9 text-[#D9A08C]" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#5C352A] mb-2">
                    Your Cart Is Empty
                  </h3>
                  <p className="text-sm text-[#5C352A]/70 max-w-xs mb-6">
                    Add a freshly baked cake, cupcake box, or brownie from our
                    menu to get started!
                  </p>
                  <a
                    href="#cakes"
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-3 rounded-full bg-[#5C352A] text-[#FFF7EB] text-sm font-semibold hover:bg-[#46271e] transition-colors"
                  >
                    Explore Our Cakes
                  </a>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white p-4 border border-[#F7C8D8]/80 shadow-sm space-y-3"
                  >
                    <div className="flex gap-3.5">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#FCE8EF] shrink-0">
                        <Image
                          src={item.image_url || "/images/logo.png"}
                          alt={item.product_name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif font-bold text-sm text-[#5C352A] truncate">
                            {item.product_name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label="Remove item"
                            className="text-[#5C352A]/45 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-[#5C352A]/70 mt-0.5">
                          {item.size} • {item.flavour}
                        </p>

                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-[#FCE8EF] text-[10px] font-semibold text-[#5C352A]">
                            {item.customization.is_eggless
                              ? "Eggless"
                              : "Regular"}
                          </span>
                          {item.customization.custom_message && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFF7EB] border border-[#F7C8D8] text-[10px] text-[#5C352A] truncate max-w-[180px]">
                              &ldquo;{item.customization.custom_message}&rdquo;
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center rounded-full bg-[#FFF7EB] border border-[#F7C8D8] px-1">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              className="p-1 text-[#5C352A]"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-[#5C352A]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="p-1 text-[#5C352A]"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="font-serif font-bold text-base text-[#5C352A]">
                              {formatINR(item.unit_price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Inline Edit Customization */}
                    {editingId === item.id ? (
                      <div className="pt-2 border-t border-[#FCE8EF] space-y-2">
                        <input
                          type="text"
                          value={editMessage}
                          onChange={(e) => setEditMessage(e.target.value)}
                          placeholder="Cake message..."
                          maxLength={60}
                          className="w-full px-3 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs text-[#5C352A]"
                        />
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 text-xs text-[#5C352A]">
                            <input
                              type="checkbox"
                              checked={editEggless}
                              onChange={(e) => setEditEggless(e.target.checked)}
                              className="accent-[#5C352A]"
                            />
                            Eggless
                          </label>
                          <button
                            type="button"
                            onClick={() => saveEditing(item.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
                          >
                            <Check className="w-3 h-3" /> Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          startEditing(
                            item.id,
                            item.customization.custom_message,
                            item.customization.is_eggless
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D9A08C] hover:text-[#5C352A] transition-colors"
                      >
                        <Edit3 className="w-3 h-3" /> Edit message / preference
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && (
              <div className="p-5 bg-white border-t border-[#F7C8D8] space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5C352A]/80">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C352A]/80">
                    <span>Est. Delivery Charge</span>
                    <span>
                      {deliveryCharge === 0
                        ? "Free"
                        : formatINR(deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between font-serif text-lg font-bold text-[#5C352A] pt-2 border-t border-[#FCE8EF]">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                {freeThreshold > 0 && subtotal < freeThreshold && (
                  <p className="text-[11px] text-[#D9A08C] text-center">
                    Add {formatINR(freeThreshold - subtotal)} more for free
                    Madurai delivery!
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#46271e] transition-colors shadow-lg shadow-[#5C352A]/15"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
