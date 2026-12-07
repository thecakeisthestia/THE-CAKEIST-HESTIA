"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Loader2,
  MessageCircle,
  CheckCircle2,
  Truck,
  Store,
  Wallet,
  QrCode,
} from "lucide-react";
import { useCart } from "./CartContext";
import { formatINR } from "@/lib/utils";
import type { BusinessSettings, PaymentSettings } from "@/types/database";
import { useToast } from "@/components/ui/ToastProvider";

const checkoutSchema = z
  .object({
    customer_name: z.string().min(2, "Full name is required"),
    customer_phone: z
      .string()
      .min(10, "Enter a valid 10-digit WhatsApp/mobile number")
      .max(15),
    fulfillment_type: z.enum(["delivery", "pickup"]),
    delivery_address: z.string(),
    delivery_area: z.string(),
    delivery_date: z.string().min(1, "Please select a delivery/pickup date"),
    delivery_time: z.string().min(1, "Please select a time slot"),
    payment_method: z.enum(["cod", "upi"]),
    payment_reference: z.string(),
    occasion_details: z.string(),
    special_instructions: z.string(),
  })
  .refine(
    (data) => {
      if (data.fulfillment_type === "delivery") {
        return (
          (data.delivery_address || "").trim().length >= 5 &&
          (data.delivery_area || "").trim().length >= 2
        );
      }
      return true;
    },
    {
      message: "Delivery address and Madurai area are required for delivery.",
      path: ["delivery_address"],
    }
  );

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: BusinessSettings;
  payment: PaymentSettings;
}

interface OrderSuccessData {
  orderNumber: string;
  totalAmount: number;
  whatsappUrl: string;
}

const TIME_SLOTS = [
  "10:00 AM - 12:00 PM",
  "12:00 PM - 3:00 PM",
  "3:00 PM - 6:00 PM",
  "6:00 PM - 9:00 PM",
];

export function CheckoutModal({
  isOpen,
  onClose,
  business,
  payment,
}: CheckoutModalProps) {
  const { items, subtotal, clearCart } = useCart();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<OrderSuccessData | null>(null);

  const minDate = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      fulfillment_type: "delivery",
      delivery_address: "",
      delivery_area: "",
      payment_method: "cod",
      payment_reference: "",
      occasion_details: "",
      special_instructions: "",
      delivery_date: minDate,
      delivery_time: TIME_SLOTS[1],
    },
  });

  const fulfillmentType = watch("fulfillment_type");
  const paymentMethod = watch("payment_method");

  const freeThreshold = Number(business.free_delivery_threshold || 0);
  const baseDelivery = Number(business.delivery_charge || 0);
  const deliveryCharge =
    fulfillmentType === "pickup"
      ? 0
      : freeThreshold > 0 && subtotal >= freeThreshold
      ? 0
      : baseDelivery;
  const grandTotal = subtotal + deliveryCharge;

  const handleClose = () => {
    setSuccessData(null);
    onClose();
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    if (submitting || successData) return;
    if (items.length === 0) {
      showToast("Your cart is empty.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            size: item.size,
            flavour: item.flavour,
            customization: item.customization,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create order");
      }

      // Clear cart ONLY after successful DB creation
      clearCart();
      reset();

      setSuccessData({
        orderNumber: data.orderNumber,
        totalAmount: data.totalAmount,
        whatsappUrl: data.whatsappUrl,
      });

      // Open WhatsApp prefilled message
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not place order",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-[#5C352A]/50 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FFF7EB] border border-[#F7C8D8] shadow-2xl p-6 sm:p-8"
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#5C352A] hover:bg-[#FCE8EF] shadow"
          >
            <X className="w-5 h-5" />
          </button>

          {successData ? (
            /* Success Screen */
            <div className="py-6 text-center max-w-lg mx-auto space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <p className="font-script text-3xl text-[#D9A08C]">
                  Almost Done!
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#5C352A] mt-1">
                  Your order has been prepared! Please send the WhatsApp message
                  to complete your request.
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 border border-[#F7C8D8] text-left space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5C352A]/70">Order ID</span>
                  <span className="font-bold text-[#5C352A]">
                    {successData.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C352A]/70">Status</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                    Pending Confirmation
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C352A]/70">Grand Total</span>
                  <span className="font-serif font-bold text-base text-[#5C352A]">
                    {formatINR(successData.totalAmount)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#5C352A]/75 leading-relaxed">
                Note: WhatsApp opens with your pre-filled order details. Please
                tap <strong>Send</strong> in WhatsApp so Sasmitha can confirm
                your baking slot.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <a
                  href={successData.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 shadow-lg"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-3.5 rounded-full bg-white border border-[#F7C8D8] text-[#5C352A] font-semibold text-sm hover:bg-[#FCE8EF]"
                >
                  Back to Bakery
                </button>
              </div>
            </div>
          ) : (
            /* Checkout Form */
            <div>
              <div className="mb-6">
                <p className="font-script text-2xl text-[#D9A08C]">
                  Freshly Baked for You
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#5C352A]">
                  Checkout &amp; WhatsApp Order
                </h2>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Fulfillment Type */}
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border cursor-pointer text-sm font-semibold transition-all ${
                      fulfillmentType === "delivery"
                        ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                        : "bg-white text-[#5C352A] border-[#F7C8D8]"
                    }`}
                  >
                    <input
                      type="radio"
                      value="delivery"
                      {...register("fulfillment_type")}
                      className="sr-only"
                    />
                    <Truck className="w-4 h-4" />
                    <span>Home Delivery</span>
                  </label>
                  <label
                    className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border cursor-pointer text-sm font-semibold transition-all ${
                      fulfillmentType === "pickup"
                        ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                        : "bg-white text-[#5C352A] border-[#F7C8D8]"
                    }`}
                  >
                    <input
                      type="radio"
                      value="pickup"
                      {...register("fulfillment_type")}
                      className="sr-only"
                    />
                    <Store className="w-4 h-4" />
                    <span>Self Pickup (Madurai)</span>
                  </label>
                </div>

                {/* Customer Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                      Full Name *
                    </label>
                    <input
                      {...register("customer_name")}
                      placeholder="Your full name"
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                    {errors.customer_name && (
                      <p className="text-xs text-rose-600 mt-1">
                        {errors.customer_name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                      WhatsApp / Mobile Number *
                    </label>
                    <input
                      {...register("customer_phone")}
                      placeholder="e.g. 9876543210"
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                    {errors.customer_phone && (
                      <p className="text-xs text-rose-600 mt-1">
                        {errors.customer_phone.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Delivery Address (if delivery) */}
                {fulfillmentType === "delivery" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                        Delivery Address *
                      </label>
                      <input
                        {...register("delivery_address")}
                        placeholder="Door no, street, landmark..."
                        className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                      />
                      {errors.delivery_address && (
                        <p className="text-xs text-rose-600 mt-1">
                          {errors.delivery_address.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                        Area in Madurai *
                      </label>
                      <input
                        {...register("delivery_area")}
                        placeholder="e.g. Anna Nagar, KK Nagar"
                        className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                      />
                    </div>
                  </div>
                )}

                {/* Date & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      min={minDate}
                      {...register("delivery_date")}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                    {errors.delivery_date && (
                      <p className="text-xs text-rose-600 mt-1">
                        {errors.delivery_date.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                      Preferred Time Slot *
                    </label>
                    <select
                      {...register("delivery_time")}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Occasion & Instructions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                      Birthday / Anniversary Details (Optional)
                    </label>
                    <input
                      {...register("occasion_details")}
                      placeholder="e.g. 1st Birthday, 5th Anniversary"
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1">
                      Special Instructions (Optional)
                    </label>
                    <input
                      {...register("special_instructions")}
                      placeholder="Less sugar, pastel theme, etc."
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="rounded-2xl bg-white p-4 border border-[#F7C8D8] space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75">
                    Payment Option
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-sm font-medium ${
                        paymentMethod === "cod"
                          ? "bg-[#FCE8EF] border-[#5C352A] text-[#5C352A]"
                          : "border-[#F7C8D8] text-[#5C352A]/80"
                      }`}
                    >
                      <input
                        type="radio"
                        value="cod"
                        {...register("payment_method")}
                        className="accent-[#5C352A]"
                      />
                      <Wallet className="w-4 h-4 text-[#D9A08C]" />
                      <span>Cash on Delivery / Pickup</span>
                    </label>

                    <label
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-sm font-medium ${
                        paymentMethod === "upi"
                          ? "bg-[#FCE8EF] border-[#5C352A] text-[#5C352A]"
                          : "border-[#F7C8D8] text-[#5C352A]/80"
                      }`}
                    >
                      <input
                        type="radio"
                        value="upi"
                        {...register("payment_method")}
                        className="accent-[#5C352A]"
                      />
                      <QrCode className="w-4 h-4 text-[#D9A08C]" />
                      <span>UPI Payment</span>
                    </label>
                  </div>

                  {paymentMethod === "upi" && (
                    <div className="p-3.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] space-y-2 text-xs text-[#5C352A]">
                      <p>
                        <strong>UPI ID:</strong> {payment.upi_id} (
                        {payment.upi_name})
                      </p>
                      <p className="text-[#5C352A]/75">
                        {payment.payment_instructions}
                      </p>
                      {payment.qr_code_url && (
                        <div className="relative w-36 h-36 rounded-xl overflow-hidden border border-[#F7C8D8] bg-white">
                          <Image
                            src={payment.qr_code_url}
                            alt="UPI QR Code"
                            fill
                            sizes="144px"
                            className="object-contain p-1"
                          />
                        </div>
                      )}
                      <input
                        {...register("payment_reference")}
                        placeholder="Optional UPI Transaction / UTR Reference"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#F7C8D8] text-xs text-[#5C352A]"
                      />
                    </div>
                  )}
                </div>

                {/* Order Summary */}
                <div className="rounded-2xl bg-white p-4 border border-[#F7C8D8] space-y-2 text-sm">
                  <h3 className="font-serif font-bold text-base text-[#5C352A] mb-2">
                    Order Summary ({items.length}{" "}
                    {items.length === 1 ? "item" : "items"})
                  </h3>
                  <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between text-xs text-[#5C352A]/80"
                      >
                        <span>
                          {item.quantity}x {item.product_name} ({item.size},{" "}
                          {item.flavour})
                        </span>
                        <span className="font-semibold">
                          {formatINR(item.unit_price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#FCE8EF] space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Charge</span>
                      <span>
                        {deliveryCharge === 0
                          ? "Free"
                          : formatINR(deliveryCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between font-serif text-lg font-bold text-[#5C352A] pt-1">
                      <span>Grand Total</span>
                      <span>{formatINR(grandTotal)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-full bg-emerald-600 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <MessageCircle className="w-5 h-5" />
                  )}
                  <span>
                    {submitting
                      ? "Preparing Your Order..."
                      : "Place Order & Open WhatsApp"}
                  </span>
                </button>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
