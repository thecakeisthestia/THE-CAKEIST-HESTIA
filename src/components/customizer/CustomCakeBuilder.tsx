"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Check,
  ShoppingBag,
  RotateCcw,
  Layers,
  Palette,
  Droplets,
  Cherry,
  MessageSquareHeart,
  Wand2,
} from "lucide-react";
import {
  CUSTOM_DRIPS,
  CUSTOM_FROSTINGS,
  CUSTOM_OCCASIONS,
  CUSTOM_SPONGES,
  CUSTOM_TIERS,
  CUSTOM_TOPPINGS,
  EGGLESS_SURCHARGE,
  computeCustomCakePrice,
  type CustomCakeConfig,
} from "@/lib/custom-cake";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/components/cart/CartContext";
import { useToast } from "@/components/ui/ToastProvider";

type BuilderStep = 1 | 2 | 3 | 4 | 5 | 6;

const INITIAL_CONFIG: CustomCakeConfig = {
  tierId: "1t-one",
  spongeId: "chocolate",
  frostingId: "pastel-pink",
  dripId: "dark-choco",
  toppingIds: ["strawberries", "gold-pearls"],
  isEggless: false,
  occasion: "Birthday",
  cakeMessage: "Happy Birthday!",
  designNotes: "",
};

export function CustomCakeBuilder() {
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useToast();

  const [step, setStep] = useState<BuilderStep>(1);
  const [config, setConfig] = useState<CustomCakeConfig>(INITIAL_CONFIG);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const computed = useMemo(() => computeCustomCakePrice(config), [config]);

  const toggleTopping = (id: string) => {
    setConfig((prev) => {
      const exists = prev.toppingIds.includes(id);
      return {
        ...prev,
        toppingIds: exists
          ? prev.toppingIds.filter((t) => t !== id)
          : [...prev.toppingIds, id],
      };
    });
  };

  const handleRandomize = () => {
    const rTier = CUSTOM_TIERS[Math.floor(Math.random() * CUSTOM_TIERS.length)];
    const rSponge =
      CUSTOM_SPONGES[Math.floor(Math.random() * CUSTOM_SPONGES.length)];
    const rFrost =
      CUSTOM_FROSTINGS[Math.floor(Math.random() * CUSTOM_FROSTINGS.length)];
    const rDrip = CUSTOM_DRIPS[Math.floor(Math.random() * CUSTOM_DRIPS.length)];
    const shuffled = [...CUSTOM_TOPPINGS].sort(() => 0.5 - Math.random());
    setConfig((prev) => ({
      ...prev,
      tierId: rTier.id,
      spongeId: rSponge.id,
      frostingId: rFrost.id,
      dripId: rDrip.id,
      toppingIds: shuffled.slice(0, 2).map((t) => t.id),
    }));
    showToast("Surprise cake recipe created!");
  };

  const handleAddCustomCake = () => {
    const toppingNames = computed.toppings.map((t) => t.name).join(", ");
    const fullDescription = [
      `Frosting: ${computed.frosting.name}`,
      `Drip: ${computed.drip.name}`,
      toppingNames ? `Toppings: ${toppingNames}` : null,
      `Occasion: ${config.occasion}`,
      config.cakeMessage ? `Msg: "${config.cakeMessage}"` : null,
      config.designNotes ? `Notes: ${config.designNotes}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    addItem({
      product_id: `custom-cake::${JSON.stringify(config)}`,
      product_name: `Custom Cake (${computed.tier.label})`,
      product_slug: "custom-cake",
      image_url: "/images/logo.png",
      size: computed.tier.weight,
      flavour: computed.sponge.name,
      customization: {
        is_eggless: config.isEggless,
        custom_message: fullDescription,
      },
      quantity: 1,
      unit_price: computed.unitPrice,
      is_available: true,
    });

    showToast("Your custom dream cake was added to the cart!");
    setIsCartOpen(true);
  };

  const stepsMeta = [
    { id: 1 as BuilderStep, label: "Tiers", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 2 as BuilderStep, label: "Flavour", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 3 as BuilderStep, label: "Frosting", icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 4 as BuilderStep, label: "Drip", icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 5 as BuilderStep, label: "Toppings", icon: <Cherry className="w-3.5 h-3.5" /> },
    { id: 6 as BuilderStep, label: "Message", icon: <MessageSquareHeart className="w-3.5 h-3.5" /> },
  ];

  const tierCount = computed.tier.tiers;
  const frostingColor = computed.frosting.color || "#F7C8D8";
  const dripColor = computed.drip.color || "transparent";
  const isDarkFrosting = frostingColor === "#5C352A";

  return (
    <section
      id="customise"
      className="py-20 sm:py-24 bg-gradient-to-b from-[#FFF7EB] via-[#FCE8EF]/65 to-[#FFF7EB] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="font-script text-3xl text-[#D9A08C] mb-1">
            Interactive Cake Studio
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5C352A] mb-3">
            Customise Your Dream Cake
          </h2>
          <p className="text-sm sm:text-base text-[#5C352A]/75">
            Play baker! Pick your tiers, sponge flavour, pastel frosting, drip
            glaze, and toppings to watch your custom cake come to life.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* LEFT: LIVE INTERACTIVE CAKE STAGE (CAKE-MAKING GAME CANVAS) */}
          <div className="lg:col-span-5 rounded-3xl bg-white/90 border border-[#F7C8D8] shadow-xl p-6 flex flex-col justify-between relative overflow-hidden">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 z-10">
              <span className="px-3 py-1 rounded-full bg-[#FCE8EF] text-[11px] font-bold text-[#5C352A]">
                {computed.tier.tiers} Tier • {computed.tier.weight}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF7EB] border border-[#F7C8D8] text-[11px] font-semibold text-[#5C352A] hover:bg-[#FCE8EF]"
                >
                  <Wand2 className="w-3 h-3 text-[#D9A08C]" />
                  Surprise Me
                </button>
                <button
                  type="button"
                  onClick={() => setConfig(INITIAL_CONFIG)}
                  className="p-1.5 rounded-full bg-[#FFF7EB] border border-[#F7C8D8] text-[#5C352A] hover:bg-[#FCE8EF]"
                  title="Reset Cake"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 3D Tilt Interactive Cake Preview */}
            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                setTilt({ x: -ny * 10, y: nx * 14 });
              }}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              style={{ perspective: "900px" }}
              className="relative flex-1 min-h-[340px] flex flex-col items-center justify-end py-8 select-none"
            >
              <motion.div
                animate={{ rotateX: tilt.x, rotateY: tilt.y }}
                transition={{ type: "spring", stiffness: 180, damping: 18 }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative flex flex-col items-center justify-end"
              >
                {/* Toppings Layer */}
                <div className="relative z-30 flex items-end justify-center gap-1.5 -mb-2 min-h-[38px]">
                  <AnimatePresence>
                    {config.toppingIds.includes("strawberries") && (
                      <motion.div
                        key="strawberries"
                        initial={{ y: -35, opacity: 0, scale: 0.5 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -20, opacity: 0, scale: 0.5 }}
                        className="flex gap-1 text-2xl drop-shadow"
                        title="Fresh Strawberries"
                      >
                        <span>🍓</span>
                        <span>🍓</span>
                      </motion.div>
                    )}
                    {config.toppingIds.includes("cherries") && (
                      <motion.div
                        key="cherries"
                        initial={{ y: -35, opacity: 0, scale: 0.5 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -20, opacity: 0, scale: 0.5 }}
                        className="text-2xl drop-shadow"
                        title="Glossy Cherries"
                      >
                        🍒
                      </motion.div>
                    )}
                    {config.toppingIds.includes("macarons") && (
                      <motion.div
                        key="macarons"
                        initial={{ y: -35, opacity: 0, scale: 0.5 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -20, opacity: 0, scale: 0.5 }}
                        className="flex items-center -space-x-1"
                        title="Macaron Crown"
                      >
                        <span className="w-5 h-3.5 rounded-full bg-[#F7C8D8] border border-[#D9A08C] shadow" />
                        <span className="w-5 h-3.5 rounded-full bg-[#FFF7EB] border border-[#D9A08C] shadow" />
                      </motion.div>
                    )}
                    {config.toppingIds.includes("edible-flowers") && (
                      <motion.div
                        key="flowers"
                        initial={{ y: -35, opacity: 0, scale: 0.5 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -20, opacity: 0, scale: 0.5 }}
                        className="text-xl drop-shadow"
                        title="Edible Flowers"
                      >
                        🌸
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Tier 3 (Topmost when 3 tiers) */}
                <AnimatePresence>
                  {tierCount >= 3 && (
                    <motion.div
                      key="tier-3"
                      initial={{ y: -30, opacity: 0, scale: 0.8 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: -20, opacity: 0, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20 }}
                      style={{ backgroundColor: frostingColor }}
                      className="relative w-28 h-14 rounded-t-2xl rounded-b-md border border-[#D9A08C]/40 shadow-md z-20 overflow-hidden"
                    >
                      {dripColor !== "transparent" && (
                        <div
                          style={{ backgroundColor: dripColor }}
                          className="absolute top-0 inset-x-0 h-3.5 rounded-b-lg opacity-95"
                        />
                      )}
                      {config.toppingIds.includes("gold-pearls") && (
                        <div className="absolute bottom-1.5 inset-x-2 flex justify-between">
                          {[0, 1, 2, 3, 4].map((d) => (
                            <span
                              key={d}
                              className="w-1.5 h-1.5 rounded-full bg-[#D9A08C]"
                            />
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tier 2 (When 2 or 3 tiers) */}
                <AnimatePresence>
                  {tierCount >= 2 && (
                    <motion.div
                      key="tier-2"
                      initial={{ y: -25, opacity: 0, scale: 0.85 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: -20, opacity: 0, scale: 0.85 }}
                      transition={{ type: "spring", stiffness: 240, damping: 20 }}
                      style={{ backgroundColor: frostingColor }}
                      className="relative w-44 h-18 rounded-t-2xl rounded-b-md border border-[#D9A08C]/40 shadow-md z-10 overflow-hidden"
                    >
                      {tierCount === 2 && dripColor !== "transparent" && (
                        <div
                          style={{ backgroundColor: dripColor }}
                          className="w-full h-4 rounded-b-xl relative"
                        >
                          <div className="flex justify-around">
                            {[10, 16, 12, 18, 11].map((h, i) => (
                              <span
                                key={i}
                                style={{ height: `${h}px`, backgroundColor: dripColor }}
                                className="w-3 rounded-b-full block"
                              />
                            ))}
                          </div>
                        </div>
                      )}
                      {config.toppingIds.includes("choco-curls") && (
                        <div className="absolute inset-x-4 top-5 flex justify-around opacity-70">
                          <span className="w-2 h-0.5 bg-[#432319] rotate-45" />
                          <span className="w-2 h-0.5 bg-[#432319] -rotate-12" />
                          <span className="w-2 h-0.5 bg-[#432319] rotate-12" />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tier 1 (Base Tier - Always visible) */}
                <motion.div
                  layout
                  style={{ backgroundColor: frostingColor }}
                  className="relative w-60 sm:w-64 h-24 rounded-t-2xl rounded-b-lg border border-[#D9A08C]/45 shadow-lg flex items-center justify-center overflow-hidden"
                >
                  {/* Drip on Base Tier if 1-tier */}
                  {tierCount === 1 && dripColor !== "transparent" && (
                    <div
                      style={{ backgroundColor: dripColor }}
                      className="absolute top-0 inset-x-0 h-4"
                    >
                      <div className="flex justify-around">
                        {[14, 22, 16, 24, 15, 20].map((h, i) => (
                          <span
                            key={i}
                            style={{ height: `${h}px`, backgroundColor: dripColor }}
                            className="w-3.5 rounded-b-full block"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sponge Peek Strip */}
                  <div
                    style={{ backgroundColor: computed.sponge.color }}
                    className="absolute bottom-2 inset-x-0 h-1 opacity-35"
                  />

                  {/* Live Message Plaque */}
                  {config.cakeMessage.trim() && (
                    <span
                      className={`relative z-10 px-3 py-1 rounded-full font-script text-lg sm:text-xl shadow-sm max-w-[85%] truncate ${
                        isDarkFrosting
                          ? "bg-[#FFF7EB]/90 text-[#5C352A]"
                          : "bg-white/80 text-[#5C352A]"
                      }`}
                    >
                      {config.cakeMessage}
                    </span>
                  )}

                  {/* Gold Sugar Pearls */}
                  {config.toppingIds.includes("gold-pearls") && (
                    <div className="absolute bottom-1.5 inset-x-3 flex justify-between">
                      {Array.from({ length: 11 }).map((_, d) => (
                        <span
                          key={d}
                          className="w-1.5 h-1.5 rounded-full bg-[#D9A08C]"
                        />
                      ))}
                    </div>
                  )}
                </motion.div>

                {/* Rose-Gold & Porcelain Cake Stand */}
                <div className="w-72 h-3 rounded-full bg-[#FFF7EB] border-2 border-[#D9A08C] shadow-md" />
                <div className="w-14 h-7 bg-gradient-to-b from-[#D9A08C] to-[#b57d69] rounded-b-lg" />
                <div className="w-32 h-2.5 rounded-full bg-[#D9A08C] shadow-lg" />
              </motion.div>
            </div>

            {/* Live Price Summary */}
            <div className="pt-4 border-t border-[#FCE8EF] flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#5C352A]/60">
                  Custom Cake Price
                </p>
                <p className="font-serif text-3xl font-bold text-[#5C352A]">
                  {formatINR(computed.unitPrice)}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FFF7EB] border border-[#F7C8D8] text-xs font-semibold text-[#5C352A]">
                {config.isEggless ? "100% Eggless" : "Regular"}
              </span>
            </div>
          </div>

          {/* RIGHT: STEP-BY-STEP GAME CONTROLS */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#F7C8D8] shadow-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            {/* Stepper Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {stepsMeta.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    step === s.id
                      ? "bg-[#5C352A] text-[#FFF7EB] shadow"
                      : "bg-[#FFF7EB] text-[#5C352A] border border-[#F7C8D8] hover:bg-[#FCE8EF]"
                  }`}
                >
                  {s.icon}
                  <span>
                    {s.id}. {s.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Step Content */}
            <div className="flex-1 min-h-[240px]">
              {step === 1 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-bold text-[#5C352A]">
                    Step 1: Choose Cake Tiers &amp; Weight
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CUSTOM_TIERS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setConfig({ ...config, tierId: t.id })}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          config.tierId === t.id
                            ? "bg-[#FCE8EF] border-[#5C352A] shadow-sm"
                            : "bg-[#FFF7EB]/60 border-[#F7C8D8] hover:bg-[#FCE8EF]/40"
                        }`}
                      >
                        <p className="font-serif font-bold text-base text-[#5C352A]">
                          {t.label}
                        </p>
                        <p className="text-xs text-[#5C352A]/75 mt-1">
                          {t.tiers} Tier{t.tiers > 1 ? "s" : ""} •{" "}
                          <strong>{formatINR(t.price)}</strong>
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-bold text-[#5C352A]">
                    Step 2: Pick Your Sponge Flavour
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CUSTOM_SPONGES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setConfig({ ...config, spongeId: s.id })}
                        className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left transition-all ${
                          config.spongeId === s.id
                            ? "bg-[#FCE8EF] border-[#5C352A]"
                            : "bg-[#FFF7EB]/60 border-[#F7C8D8]"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: s.color }}
                          className="w-7 h-7 rounded-full border border-[#5C352A]/20 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-sm text-[#5C352A]">
                            {s.name}
                          </p>
                          <p className="text-xs text-[#5C352A]/65">
                            {s.price === 0 ? "Included" : `+₹${s.price}`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-bold text-[#5C352A]">
                    Step 3: Select Buttercream Frosting Color
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {CUSTOM_FROSTINGS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setConfig({ ...config, frostingId: f.id })
                        }
                        className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left transition-all ${
                          config.frostingId === f.id
                            ? "bg-[#FCE8EF] border-[#5C352A]"
                            : "bg-[#FFF7EB]/60 border-[#F7C8D8]"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: f.color }}
                          className="w-7 h-7 rounded-full border border-[#5C352A]/25 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-xs sm:text-sm text-[#5C352A]">
                            {f.name}
                          </p>
                          <p className="text-[11px] text-[#5C352A]/65">
                            {f.price === 0 ? "Included" : `+₹${f.price}`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-bold text-[#5C352A]">
                    Step 4: Choose Ganache Drip / Glaze
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CUSTOM_DRIPS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setConfig({ ...config, dripId: d.id })}
                        className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                          config.dripId === d.id
                            ? "bg-[#FCE8EF] border-[#5C352A]"
                            : "bg-[#FFF7EB]/60 border-[#F7C8D8]"
                        }`}
                      >
                        <span className="font-semibold text-sm text-[#5C352A]">
                          {d.name}
                        </span>
                        <span className="text-xs font-bold text-[#D9A08C]">
                          {d.price === 0 ? "Included" : `+₹${d.price}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-bold text-[#5C352A]">
                    Step 5: Add Toppings &amp; Decorations
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {CUSTOM_TOPPINGS.map((tp) => {
                      const active = config.toppingIds.includes(tp.id);
                      return (
                        <button
                          key={tp.id}
                          type="button"
                          onClick={() => toggleTopping(tp.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between gap-2 ${
                            active
                              ? "bg-[#5C352A] text-[#FFF7EB] border-[#5C352A]"
                              : "bg-[#FFF7EB]/60 text-[#5C352A] border-[#F7C8D8]"
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-xs sm:text-sm">
                              {tp.name}
                            </p>
                            <p
                              className={`text-[11px] ${
                                active ? "text-[#F7C8D8]" : "text-[#5C352A]/65"
                              }`}
                            >
                              +₹{tp.price}
                            </p>
                          </div>
                          {active && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-bold text-[#5C352A]">
                    Step 6: Cake Message &amp; Requirements
                  </h3>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, isEggless: false })}
                      className={`flex-1 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold ${
                        !config.isEggless
                          ? "bg-[#5C352A] text-white border-[#5C352A]"
                          : "bg-[#FFF7EB] text-[#5C352A] border-[#F7C8D8]"
                      }`}
                    >
                      Regular (With Egg)
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, isEggless: true })}
                      className={`flex-1 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold ${
                        config.isEggless
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-[#FFF7EB] text-[#5C352A] border-[#F7C8D8]"
                      }`}
                    >
                      100% Eggless (+₹{EGGLESS_SURCHARGE})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#5C352A]/75 mb-1">
                        Occasion
                      </label>
                      <select
                        value={config.occasion}
                        onChange={(e) =>
                          setConfig({ ...config, occasion: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                      >
                        {CUSTOM_OCCASIONS.map((occ) => (
                          <option key={occ} value={occ}>
                            {occ}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#5C352A]/75 mb-1">
                        Message on Cake
                      </label>
                      <input
                        maxLength={45}
                        value={config.cakeMessage}
                        onChange={(e) =>
                          setConfig({ ...config, cakeMessage: e.target.value })
                        }
                        placeholder="Happy Birthday!"
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#5C352A]/75 mb-1">
                      Extra Design Requirements (Optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={200}
                      value={config.designNotes}
                      onChange={(e) =>
                        setConfig({ ...config, designNotes: e.target.value })
                      }
                      placeholder="Theme details, colour shade notes, less sugar, etc."
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="pt-4 border-t border-[#FCE8EF] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1) as BuilderStep)}
                  className="px-4 py-2.5 rounded-full bg-[#FFF7EB] border border-[#F7C8D8] text-xs font-semibold text-[#5C352A] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={step === 6}
                  onClick={() => setStep((s) => Math.min(6, s + 1) as BuilderStep)}
                  className="px-4 py-2.5 rounded-full bg-[#FCE8EF] text-xs font-semibold text-[#5C352A] disabled:opacity-40"
                >
                  Next Step
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddCustomCake}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm shadow-lg shadow-[#5C352A]/15 hover:bg-[#482920] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  Add Custom Cake to Cart • {formatINR(computed.unitPrice)}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
