"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";

export function LuxuryLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 950);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#FFF7EB]"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="relative w-24 h-24 rounded-full overflow-hidden shadow-xl border-2 border-[#D9A08C]">
              <Image
                src="/images/logo.png"
                alt="The Cakeist Hestia"
                fill
                sizes="96px"
                className="object-cover"
                priority
              />
            </div>
            <p className="font-script text-3xl text-[#5C352A]">
              The Cakeist Hestia
            </p>
            <div className="w-36 h-1 rounded-full bg-[#FCE8EF] overflow-hidden">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 0.85, ease: "easeInOut" }}
                className="w-full h-full bg-gradient-to-r from-[#F7C8D8] via-[#D9A08C] to-[#F7C8D8]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
