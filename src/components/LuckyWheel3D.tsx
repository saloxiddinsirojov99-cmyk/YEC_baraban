"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { YecLogo } from "@/components/YecLogo";
import type { PrizeItem } from "@/types/raffle";

interface LuckyWheel3DProps {
  prizes: PrizeItem[];
  rotation: number;
  isSpinning: boolean;
  canSpin: boolean;
  highlightedPrizeId: string | null;
  onSpin: () => void;
  onSpinComplete: () => void;
}

const SEGMENT_PALETTE = [
  { fill: "#102a4c", accent: "#1b4275" }, // Royal Navy
  { fill: "#5a1324", accent: "#7b1d34" }, // Imperial Burgundy
  { fill: "#0e3f33", accent: "#175b4a" }, // Emerald Velvet
  { fill: "#1c202c", accent: "#2c3244" }, // Obsidian Slate
  { fill: "#4b3216", accent: "#694720" }, // Antique Bronze
  { fill: "#1d385c", accent: "#2a4f80" }, // Deep Sapphire
];

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)} Z`;
}

function formatSegmentLabel(name: string, totalSegments: number): string {
  const maxLen = totalSegments <= 6 ? 18 : totalSegments <= 10 ? 14 : 11;
  if (name.length <= maxLen) return name;
  return `${name.slice(0, maxLen - 1)}…`;
}

export function LuckyWheel3D({
  prizes,
  rotation,
  isSpinning,
  canSpin,
  highlightedPrizeId,
  onSpin,
  onSpinComplete,
}: LuckyWheel3DProps) {
  const count = prizes.length;
  const sliceAngle = count > 0 ? 360 / count : 360;

  // 24 perimeter LED bulbs around the metallic bezel
  const bulbs = useMemo(() => {
    return Array.from({ length: 24 }, (_, idx) => {
      const angle = idx * 15;
      const pos = polarToCartesian(250, 250, 236, angle);
      return { idx, x: pos.x, y: pos.y, even: idx % 2 === 0 };
    });
  }, []);

  const fontSize = useMemo(() => {
    if (count <= 2) return 18;
    if (count <= 4) return 16;
    if (count <= 6) return 14;
    if (count <= 9) return 12;
    if (count <= 12) return 10.5;
    return 9;
  }, [count]);

  const interactive = canSpin && !isSpinning;

  return (
    <button
      type="button"
      onClick={() => {
        if (interactive) onSpin();
      }}
      disabled={!interactive}
      aria-label="Barabanni aylantirish"
      className={`group relative block w-full max-w-[330px] sm:max-w-[430px] md:max-w-[490px] xl:max-w-[540px] 2xl:max-w-[600px] aspect-square mx-auto select-none rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/60 transition-transform duration-200 touch-manipulation ${
        interactive
          ? "cursor-pointer hover:scale-[1.015] active:scale-[0.985]"
          : isSpinning
            ? "cursor-wait"
            : "cursor-not-allowed"
      }`}
    >
      {/* Ambient 3D floor / stage glow */}
      <div
        aria-hidden="true"
        className={`absolute -inset-4 rounded-full blur-2xl transition-opacity duration-700 pointer-events-none ${
          isSpinning ? "opacity-90" : "opacity-55"
        }`}
        style={{
          background:
            "radial-gradient(circle, rgba(245,196,81,0.28) 0%, rgba(16,42,76,0.22) 55%, transparent 75%)",
        }}
      />

      {/* Top 3D Pointer (12 o'clock) */}
      <div
        aria-hidden="true"
        className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)]"
      >
        <svg width="46" height="52" viewBox="0 0 46 52" className="w-9 h-10 sm:w-11 sm:h-12">
          <defs>
            <linearGradient id="pointerGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="45%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <linearGradient id="pointerRuby" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#9f1239" />
            </linearGradient>
          </defs>
          <path
            d="M23 50 L6 14 C4 8 9 2 16 2 L30 2 C37 2 42 8 40 14 Z"
            fill="url(#pointerGold)"
            stroke="#fef08a"
            strokeWidth="1.5"
          />
          <circle cx="23" cy="14" r="6.5" fill="url(#pointerRuby)" stroke="#fef08a" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Outer Stationary 3D Metallic Drum Housing */}
      <div className="relative w-full h-full rounded-full p-[4.5%] bg-gradient-to-br from-amber-200 via-amber-500 to-amber-900 shadow-[0_24px_70px_rgba(0,0,0,0.85),inset_0_2px_6px_rgba(255,255,255,0.55),inset_0_-8px_18px_rgba(0,0,0,0.75)]">
        {/* Inner dark metallic channel */}
        <div className="relative w-full h-full rounded-full bg-[#090d16] p-[1.5%] shadow-[inset_0_6px_18px_rgba(0,0,0,0.95)]">
          {/* Stationary Perimeter Jewel Bulbs SVG Overlay */}
          <svg
            viewBox="0 0 500 500"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {bulbs.map((b) => (
              <circle
                key={b.idx}
                cx={b.x}
                cy={b.y}
                r={isSpinning ? (b.even ? 4.4 : 3.4) : 3.8}
                fill={
                  isSpinning
                    ? b.even
                      ? "#fef08a"
                      : "#f59e0b"
                    : b.even
                      ? "#fde047"
                      : "#d97706"
                }
                opacity={isSpinning ? 0.95 : 0.78}
              />
            ))}
          </svg>

          {/* Rotating Wheel Disc */}
          <motion.div
            className="relative w-full h-full rounded-full overflow-hidden shadow-[inset_0_0_28px_rgba(0,0,0,0.8)]"
            animate={{ rotate: rotation }}
            transition={{
              duration: 5.2,
              ease: [0.12, 0.82, 0.16, 1],
            }}
            onAnimationComplete={() => {
              if (isSpinning) {
                onSpinComplete();
              }
            }}
          >
            <svg viewBox="0 0 500 500" className="w-full h-full block">
              <defs>
                <radialGradient id="wheelGloss" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.02)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.38)" />
                </radialGradient>
                <linearGradient id="goldDivider" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#d4af37" />
                  <stop offset="100%" stopColor="#854d0e" />
                </linearGradient>
              </defs>

              {count === 0 && (
                <g>
                  <circle cx="250" cy="250" r="248" fill="#101829" stroke="#d4af37" strokeWidth="3" />
                  <text
                    x="250"
                    y="155"
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize="16"
                    fontWeight="700"
                    letterSpacing="2"
                  >
                    SOVG&apos;ALAR QO&apos;SHING
                  </text>
                </g>
              )}

              {count === 1 && (
                <g>
                  <circle
                    cx="250"
                    cy="250"
                    r="248"
                    fill={SEGMENT_PALETTE[0].fill}
                    stroke="#d4af37"
                    strokeWidth="3"
                  />
                  {highlightedPrizeId === prizes[0].id && (
                    <circle
                      cx="250"
                      cy="250"
                      r="245"
                      fill="rgba(250, 204, 21, 0.22)"
                      stroke="#fef08a"
                      strokeWidth="5"
                    />
                  )}
                  <text
                    x="250"
                    y="125"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fef9c3"
                    fontSize="18"
                    fontWeight="700"
                    letterSpacing="0.8"
                  >
                    {formatSegmentLabel(prizes[0].name, 1)}
                  </text>
                </g>
              )}

              {count >= 2 &&
                prizes.map((prize, index) => {
                  const startAngle = index * sliceAngle;
                  const endAngle = (index + 1) * sliceAngle;
                  const midAngle = startAngle + sliceAngle / 2;
                  const palette = SEGMENT_PALETTE[index % SEGMENT_PALETTE.length];
                  const isHighlighted = highlightedPrizeId === prize.id;

                  return (
                    <g key={prize.id}>
                      <path
                        d={createSlicePath(250, 250, 248, startAngle, endAngle)}
                        fill={palette.fill}
                        stroke="url(#goldDivider)"
                        strokeWidth="2.2"
                      />
                      {isHighlighted && (
                        <path
                          d={createSlicePath(250, 250, 246, startAngle, endAngle)}
                          fill="rgba(250, 204, 21, 0.28)"
                          stroke="#fef08a"
                          strokeWidth="3.5"
                        />
                      )}
                      {/* Radial Segment Text */}
                      <g transform={`translate(250, 250) rotate(${midAngle - 90})`}>
                        <text
                          x={146}
                          y={0}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isHighlighted ? "#ffffff" : "#fef3c7"}
                          fontSize={fontSize}
                          fontWeight="700"
                          letterSpacing="0.4"
                          style={{
                            textShadow: "0 2px 6px rgba(0,0,0,0.95)",
                          }}
                        >
                          {formatSegmentLabel(prize.name, count)}
                        </text>
                      </g>
                    </g>
                  );
                })}

              {/* 3D Specular Gloss Overlay */}
              <circle cx="250" cy="250" r="248" fill="url(#wheelGloss)" pointerEvents="none" />
              <circle
                cx="250"
                cy="250"
                r="247"
                fill="none"
                stroke="#facc15"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
            </svg>
          </motion.div>

          {/* Center 3D Luxury Hub with Exact YEC Logo */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="w-[23%] h-[23%] rounded-full p-[3px] bg-gradient-to-br from-amber-100 via-amber-400 to-amber-800 shadow-[0_10px_30px_rgba(0,0,0,0.9),0_0_20px_rgba(245,158,11,0.35)]">
              <div className="w-full h-full rounded-full bg-white p-[3px] shadow-inner">
                <YecLogo size="hub" className="ring-0 shadow-none" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
