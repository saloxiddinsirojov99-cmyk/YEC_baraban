"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Sparkles, ArrowRight } from "lucide-react";
import { YecLogo } from "@/components/YecLogo";

interface WinnerModalProps {
  winner: {
    id: string;
    name: string;
    remainingCount: number;
  } | null;
  onClose: () => void;
}

export function WinnerModal({ winner, onClose }: WinnerModalProps) {
  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-amber-400/50 bg-gradient-to-b from-[#11192e] to-[#080d1a] p-6 sm:p-8 text-center shadow-[0_30px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(245,158,11,0.25)] overflow-hidden"
          >
            {/* Top radiant glow */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-48 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />

            <div className="relative flex flex-col items-center">
              <div className="flex items-center gap-2 mb-4">
                <YecLogo size="sm" />
                <span className="font-display text-sm sm:text-base font-bold tracking-[0.16em] text-amber-300">
                  YEC LUCKY DRAW
                </span>
              </div>

              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.4)] mb-4">
                <Trophy className="w-8 h-8 text-slate-950" />
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tabriklaymiz!</span>
                <Sparkles className="w-3.5 h-3.5" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight break-words max-w-full mb-3">
                {winner.name}
              </h2>

              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-xs sm:text-sm text-amber-200 mb-6">
                <span>Qolgan soni:</span>
                <strong className="text-amber-300 font-bold">
                  {winner.remainingCount} ta
                </strong>
                {winner.remainingCount === 0 && (
                  <span className="text-rose-300 font-medium">(Tugadi)</span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-[0_10px_28px_rgba(245,158,11,0.35)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
              >
                <span>Davom etish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
