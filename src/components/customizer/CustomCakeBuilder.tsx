"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Camera,
  Mic,
  Square,
  Trash2,
  MessageCircle,
  Loader2,
  CheckCircle2,
  Truck,
  Store,
  Sparkles,
  X,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

const WEIGHT_OPTIONS = ["0.5 kg", "1 kg", "1.5 kg", "2 kg", "3 kg+", "Cupcake / Brownie Box"];
const TIME_SLOTS = [
  "10:00 AM - 12:00 PM",
  "12:00 PM - 3:00 PM",
  "3:00 PM - 6:00 PM",
  "6:00 PM - 9:00 PM",
];

export function CustomCakeBuilder() {
  const { showToast } = useToast();
  const [minDate, setMinDate] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"delivery" | "pickup">("delivery");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      const today = new Date().toISOString().split("T")[0];
      setMinDate(today);
      setDeliveryDate((prev) => prev || today);
    }, 0);
    return () => clearTimeout(id);
  }, []);
  const [deliveryTime, setDeliveryTime] = useState(TIME_SLOTS[1]);
  const [cakeWeight, setCakeWeight] = useState("1 kg");
  const [flavour, setFlavour] = useState("Belgian Chocolate");
  const [isEggless, setIsEggless] = useState(false);
  const [suggestion, setSuggestion] = useState("");

  // Reference images
  const [refImages, setRefImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Voice Note Recorder
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceNoteUrl, setVoiceNoteUrl] = useState<string | null>(null);
  const [localAudioPreview, setLocalAudioPreview] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    orderNumber: string;
    whatsappUrl: string;
  } | null>(null);

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (refImages.length + files.length > 5) {
      showToast("You can upload up to 5 reference photos.", "error");
      return;
    }

    setUploadingImages(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kind", "image");
        const res = await fetch("/api/custom-order/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Image upload failed");
        uploaded.push(data.url);
      }
      setRefImages((prev) => [...prev, ...uploaded]);
      showToast("Reference photo(s) uploaded!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not upload image",
        "error"
      );
    } finally {
      setUploadingImages(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const preview = URL.createObjectURL(blob);
        setLocalAudioPreview(preview);

        setUploadingAudio(true);
        try {
          const ext = blob.type.includes("ogg") ? "ogg" : "webm";
          const file = new File([blob], `voice-note.${ext}`, {
            type: blob.type || "audio/webm",
          });
          const fd = new FormData();
          fd.append("file", file);
          fd.append("kind", "audio");

          const res = await fetch("/api/custom-order/upload", {
            method: "POST",
            body: fd,
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Voice upload failed");
          setVoiceNoteUrl(data.url);
          showToast("Voice note recorded & attached!");
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : "Failed to save voice note",
            "error"
          );
        } finally {
          setUploadingAudio(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      showToast(
        "Microphone permission is needed to record a voice note.",
        "error"
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const clearVoiceNote = () => {
    setVoiceNoteUrl(null);
    setLocalAudioPreview(null);
    setRecordingSeconds(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!customerName.trim() || customerPhone.trim().length < 10) {
      showToast("Please enter your full name and WhatsApp number.", "error");
      return;
    }

    if (fulfillmentType === "delivery" && deliveryAddress.trim().length < 5) {
      showToast("Please enter your Madurai delivery address.", "error");
      return;
    }

    const finalSuggestion =
      suggestion.trim() ||
      (voiceNoteUrl
        ? "Please listen to my attached voice note for cake details."
        : "");

    if (!finalSuggestion) {
      showToast(
        "Please write your cake requirements or record a voice note.",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/custom-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          fulfillment_type: fulfillmentType,
          delivery_address: deliveryAddress.trim(),
          delivery_area: deliveryArea.trim(),
          delivery_date: deliveryDate,
          delivery_time: deliveryTime,
          cake_weight: cakeWeight,
          flavour: flavour.trim() || "Custom",
          is_eggless: isEggless,
          suggestion_message: finalSuggestion,
          reference_images: refImages,
          voice_note_url: voiceNoteUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit custom order");

      setSuccessInfo({
        orderNumber: data.orderNumber,
        whatsappUrl: data.whatsappUrl,
      });

      showToast("Custom order saved! Opening WhatsApp...");
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to submit custom order",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccessInfo(null);
    setCustomerName("");
    setCustomerPhone("");
    setDeliveryAddress("");
    setDeliveryArea("");
    setSuggestion("");
    setRefImages([]);
    clearVoiceNote();
  };

  return (
    <section
      id="customise"
      className="py-20 sm:py-24 bg-gradient-to-b from-[#FFF7EB] via-[#FCE8EF]/45 to-[#FFF7EB]"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <p className="font-script text-3xl text-[#D9A08C] mb-1">
            Share Your Dream Design
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#382018] mb-3 uppercase tracking-tight">
            YOUR CAKE. YOUR CREATION.
          </h2>
          <p className="text-sm sm:text-base text-[#382018]/75">
            Upload reference cake pictures, record a voice note, or type your
            suggestions — your request goes straight to our kitchen and WhatsApp!
          </p>
        </motion.div>

        <div className="rounded-3xl bg-white border border-[#F7C8D8] shadow-xl p-6 sm:p-8">
          {successInfo ? (
            <div className="py-8 text-center max-w-lg mx-auto space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <p className="font-script text-3xl text-[#D9A08C]">
                  Request Sent!
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#5C352A] mt-1">
                  Your Custom Order Has Been Saved!
                </h3>
                <p className="text-sm text-[#5C352A]/75 mt-2">
                  Order ID: <strong>{successInfo.orderNumber}</strong> — Please
                  tap <strong>Send</strong> in WhatsApp so Sasmitha can confirm
                  your custom cake design and price.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <a
                  href={successInfo.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 shadow-lg"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Custom Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3.5 rounded-full bg-[#FCE8EF] text-[#5C352A] font-semibold text-sm hover:bg-[#F7C8D8]"
                >
                  Create Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 1. Reference Pictures Upload */}
              <div className="rounded-2xl bg-[#FFF7EB] p-5 border border-[#F7C8D8] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Camera className="w-5 h-5 text-[#D9A08C]" />
                    <h3 className="font-serif text-lg font-bold text-[#5C352A]">
                      1. Upload Reference Cake Picture(s)
                    </h3>
                  </div>
                  <span className="text-xs text-[#5C352A]/65">
                    Up to 5 photos (optional)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {refImages.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow"
                    >
                      <Image
                        src={url}
                        alt={`Reference ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setRefImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-600 text-white"
                        aria-label="Remove reference image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  <label className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border-2 border-dashed border-[#D9A08C] text-xs sm:text-sm font-semibold text-[#5C352A] cursor-pointer hover:bg-[#FCE8EF]/50 transition-colors">
                    {uploadingImages ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4 text-[#D9A08C]" />
                    )}
                    <span>
                      {uploadingImages ? "Uploading..." : "Choose Cake Photos"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => handleImageUpload(e.target.files)}
                    />
                  </label>
                </div>
              </div>

              {/* 2. Voice Note & Suggestion Message */}
              <div className="rounded-2xl bg-[#FCE8EF]/55 p-5 border border-[#F7C8D8] space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#D9A08C]" />
                  <h3 className="font-serif text-lg font-bold text-[#5C352A]">
                    2. Voice Note &amp; Your Cake Suggestions
                  </h3>
                </div>

                {/* Voice Recorder Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={uploadingAudio}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5C352A] text-[#FFF7EB] text-xs sm:text-sm font-semibold hover:bg-[#46271e] transition-colors shadow-sm"
                    >
                      <Mic className="w-4 h-4" />
                      <span>
                        {voiceNoteUrl
                          ? "Re-record Voice Note"
                          : "Record Voice Note"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 text-white text-xs sm:text-sm font-semibold animate-pulse shadow"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Stop Recording ({recordingSeconds}s)</span>
                    </button>
                  )}

                  {uploadingAudio && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#5C352A]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Saving voice note...
                    </span>
                  )}

                  {(localAudioPreview || voiceNoteUrl) && !isRecording && (
                    <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                      <audio
                        controls
                        src={voiceNoteUrl || localAudioPreview || undefined}
                        className="h-9 flex-1"
                      />
                      <button
                        type="button"
                        onClick={clearVoiceNote}
                        className="p-2 rounded-full bg-white text-rose-600 border border-[#F7C8D8]"
                        title="Delete voice note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Text Suggestion / Message */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                    Type Your Suggestion / Cake Message / Theme Details *
                  </label>
                  <textarea
                    rows={3}
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    placeholder="e.g. Need a 2-tier baby pink floral cake with 'Happy Birthday Ananya' written on top, less sugar, fresh strawberry filling..."
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
                  />
                </div>

                {/* Weight, Flavour, Eggless */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#5C352A]/75 mb-1">
                      Weight / Size
                    </label>
                    <select
                      value={cakeWeight}
                      onChange={(e) => setCakeWeight(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    >
                      {WEIGHT_OPTIONS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#5C352A]/75 mb-1">
                      Preferred Flavour
                    </label>
                    <input
                      value={flavour}
                      onChange={(e) => setFlavour(e.target.value)}
                      placeholder="e.g. Belgian Chocolate, Red Velvet"
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-white border border-[#F7C8D8] text-sm font-semibold text-[#5C352A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isEggless}
                        onChange={(e) => setIsEggless(e.target.checked)}
                        className="accent-[#5C352A]"
                      />
                      <span>100% Eggless</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* 3. Customer & Delivery Details */}
              <div className="space-y-4">
                <h3 className="font-serif text-lg font-bold text-[#5C352A]">
                  3. Your Contact &amp; Delivery Details
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("delivery")}
                    className={`flex items-center justify-center gap-2 py-3 rounded-2xl border text-xs sm:text-sm font-semibold ${
                      fulfillmentType === "delivery"
                        ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                        : "bg-[#FFF7EB] text-[#5C352A] border-[#F7C8D8]"
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Home Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("pickup")}
                    className={`flex items-center justify-center gap-2 py-3 rounded-2xl border text-xs sm:text-sm font-semibold ${
                      fulfillmentType === "pickup"
                        ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                        : "bg-[#FFF7EB] text-[#5C352A] border-[#F7C8D8]"
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>Self Pickup (Madurai)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name *"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                  />
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="WhatsApp / Mobile Number *"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                  />
                </div>

                {fulfillmentType === "delivery" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Delivery Address (Door no, Street, Landmark) *"
                      className="sm:col-span-2 w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                    <input
                      value={deliveryArea}
                      onChange={(e) => setDeliveryArea(e.target.value)}
                      placeholder="Area in Madurai"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="date"
                    min={minDate}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                  />
                  <select
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingImages || uploadingAudio}
                className="w-full py-4 rounded-full bg-emerald-600 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 hover:bg-emerald-700 transition-colors shadow-lg disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <MessageCircle className="w-5 h-5" />
                )}
                <span>
                  {submitting
                    ? "Sending Custom Order..."
                    : "Place Custom Order & Send to WhatsApp"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
