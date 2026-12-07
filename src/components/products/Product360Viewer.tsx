"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Rotate3d, RotateCcw, Pause, Play } from "lucide-react";

interface Product360ViewerProps {
  src: string;
  alt: string;
  soldOut?: boolean;
}

export function Product360Viewer({
  src,
  alt,
  soldOut = false,
}: Product360ViewerProps) {
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(6);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dragging, setDragging] = useState(false);

  const lastPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!autoSpin || dragging) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setRotY((prev) => (prev + dt * 36) % 360);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin, dragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setAutoSpin(false);
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !lastPos.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };

    setRotY((prev) => (prev + dx * 0.75) % 360);
    setRotX((prev) => Math.max(-24, Math.min(24, prev - dy * 0.35)));
  };

  const handlePointerUp = () => {
    setDragging(false);
    lastPos.current = null;
  };

  const normalizedAngle = Math.round(((rotY % 360) + 360) % 360);

  return (
    <div className="relative w-full aspect-square rounded-2xl bg-gradient-to-b from-[#FFF7EB] via-[#FCE8EF]/65 to-[#F7C8D8]/35 border border-[#F7C8D8] overflow-hidden select-none">
      {/* Top Badges */}
      <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-[#F7C8D8] text-[11px] font-bold text-[#5C352A] shadow-sm">
        <Rotate3d className="w-3.5 h-3.5 text-[#D9A08C]" />
        <span>360° 3D Cutout • {normalizedAngle}°</span>
      </div>

      {/* Controls */}
      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          className="p-2 rounded-full bg-white/90 hover:bg-white text-[#5C352A] border border-[#F7C8D8] shadow-sm transition-colors"
          title={autoSpin ? "Pause 360° spin" : "Play 360° spin"}
          aria-label={autoSpin ? "Pause 360° spin" : "Play 360° spin"}
        >
          {autoSpin ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setRotY(0);
            setRotX(6);
            setAutoSpin(false);
          }}
          className="p-2 rounded-full bg-white/90 hover:bg-white text-[#5C352A] border border-[#F7C8D8] shadow-sm transition-colors"
          title="Reset 3D angle"
          aria-label="Reset 3D angle"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactive 3D Cutout Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ perspective: "1100px" }}
        className={`w-full h-full flex items-center justify-center p-6 touch-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          style={{
            transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            transformStyle: "preserve-3d",
          }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {/* Floating Cutout Product */}
          <div className="relative w-[86%] h-[86%]">
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-contain pointer-events-none"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {soldOut && (
        <div className="absolute inset-0 z-30 bg-[#5C352A]/40 flex items-center justify-center pointer-events-none">
          <span className="px-5 py-2 rounded-full bg-white text-[#5C352A] font-bold text-sm shadow">
            Sold Out
          </span>
        </div>
      )}
    </div>
  );
}
