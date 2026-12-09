"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  MessageSquareHeart,
  Send,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Review } from "@/types/database";
import { useToast } from "@/components/ui/ToastProvider";

const reviewSchema = z.object({
  customer_name: z.string().min(2, "Please enter your name").max(80),
  rating: z.number().min(1).max(5),
  review_text: z
    .string()
    .min(10, "Please share a few words about your cake (min 10 characters)")
    .max(500),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [selectedRating, setSelectedRating] = useState(5);
  const [carouselIdx, setCarouselIdx] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      customer_name: "",
      rating: 5,
      review_text: "",
    },
  });

  const onSubmit = async (values: ReviewFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit review");
      }
      showToast(
        "Thank you! Your review has been submitted and will appear once approved."
      );
      reset();
      setSelectedRating(5);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to submit review",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="py-20 sm:py-24 bg-gradient-to-b from-[#FCE8EF]/60 to-[#FFF7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="font-script text-3xl text-[#D9A08C] mb-1">
            Sweet Words
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5C352A] mb-3">
            Loved by Madurai Families
          </h2>
          <p className="text-sm sm:text-base text-[#5C352A]/75">
            Real stories and celebrations shared by our wonderful customers.
          </p>
        </div>

        {/* Approved Reviews Carousel */}
        {reviews.length > 0 ? (
          <div className="max-w-3xl mx-auto mb-14 relative">
            <AnimatePresence mode="wait">
              {(() => {
                const rev = reviews[carouselIdx % reviews.length];
                return (
                  <motion.div
                    key={rev.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-3xl bg-white p-8 sm:p-10 border border-[#F7C8D8] shadow-md text-center space-y-4"
                  >
                    <div className="flex items-center justify-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < rev.rating
                              ? "text-[#D9A08C] fill-[#D9A08C]"
                              : "text-stone-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-base sm:text-lg text-[#5C352A]/85 leading-relaxed italic max-w-xl mx-auto">
                      &ldquo;{rev.review_text}&rdquo;
                    </p>
                    {rev.image_url && (
                      <div className="relative h-44 w-44 mx-auto rounded-2xl overflow-hidden">
                        <Image
                          src={rev.image_url}
                          alt={`Cake review by ${rev.customer_name}`}
                          fill
                          sizes="176px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <p className="font-serif font-bold text-base text-[#5C352A]">
                      — {rev.customer_name}
                    </p>
                  </motion.div>
                );
              })()}
            </AnimatePresence>

            {reviews.length > 1 && (
              <div className="flex items-center justify-center gap-4 mt-5">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx(
                      (i) => (i - 1 + reviews.length) % reviews.length
                    )
                  }
                  aria-label="Previous review"
                  className="p-2.5 rounded-full bg-white border border-[#F7C8D8] text-[#5C352A] hover:bg-[#FCE8EF] shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {reviews.map((r, i) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setCarouselIdx(i)}
                      aria-label={`Review ${i + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        i === carouselIdx % reviews.length
                          ? "w-6 bg-[#5C352A]"
                          : "w-2 bg-[#D9A08C]/45"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((i) => (i + 1) % reviews.length)
                  }
                  aria-label="Next review"
                  className="p-2.5 rounded-full bg-white border border-[#F7C8D8] text-[#5C352A] hover:bg-[#FCE8EF] shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-3xl bg-white/80 border border-[#F7C8D8] p-8 text-center mb-12 max-w-xl mx-auto">
            <MessageSquareHeart className="w-8 h-8 text-[#D9A08C] mx-auto mb-2" />
            <p className="text-sm text-[#5C352A]/75">
              Be the first to share your sweet experience with The Cakeist
              Hestia!
            </p>
          </div>
        )}

        {/* Submit Review Form */}
        <div className="max-w-2xl mx-auto rounded-3xl bg-white p-6 sm:p-8 border border-[#F7C8D8] shadow-md">
          <h3 className="font-serif text-2xl font-bold text-[#5C352A] mb-1 text-center">
            Share Your Experience
          </h3>
          <p className="text-xs sm:text-sm text-[#5C352A]/70 text-center mb-6">
            Ordered a cake from us? We&apos;d love to hear your thoughts!
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                  Your Name
                </label>
                <input
                  {...register("customer_name")}
                  placeholder="e.g. Divya Krishnan"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                />
                {errors.customer_name && (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.customer_name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                  Rating
                </label>
                <div className="flex items-center gap-2 h-[42px] px-4 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        setSelectedRating(star);
                        setValue("rating", star);
                      }}
                      aria-label={`Rate ${star} stars`}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-5 h-5 transition-transform hover:scale-110 ${
                          star <= selectedRating
                            ? "text-[#D9A08C] fill-[#D9A08C]"
                            : "text-stone-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                Your Review
              </label>
              <textarea
                {...register("review_text")}
                rows={3}
                placeholder="Tell us about the taste, design, and delivery..."
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
              />
              {errors.review_text && (
                <p className="text-xs text-rose-600 mt-1">
                  {errors.review_text.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#482920] transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{submitting ? "Submitting..." : "Submit Review"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
