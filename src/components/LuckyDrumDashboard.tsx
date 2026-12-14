"use client";

import React, { useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  Gift,
  History,
  RotateCw,
  Settings2,
  AlertCircle,
  Loader2,
  PackageCheck,
  Repeat,
  Trash2,
} from "lucide-react";
import { YecLogo } from "@/components/YecLogo";
import { LuckyWheel3D } from "@/components/LuckyWheel3D";
import { WinnerModal } from "@/components/WinnerModal";
import { PrizeManagerModal } from "@/components/PrizeManagerModal";
import {
  cryptoRandomInt,
  generateId,
  loadHistoryFromStorage,
  loadPrizesFromStorage,
  pickWeightedWinner,
  saveHistoryToStorage,
  savePrizesToStorage,
} from "@/lib/raffle-engine";
import type { DrawHistoryItem, PrizeItem } from "@/types/raffle";

interface PendingSpinResult {
  winner: {
    id: string;
    name: string;
    initialCount: number;
    remainingCount: number;
  };
  history: DrawHistoryItem;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year} ${hours}:${mins}`;
}

export function LuckyDrumDashboard() {
  const [prizes, setPrizes] = useState<PrizeItem[]>(() => loadPrizesFromStorage());
  const [history, setHistory] = useState<DrawHistoryItem[]>(() => loadHistoryFromStorage());
  const [allowRepeat, setAllowRepeat] = useState<boolean>(false);

  // Snapshot of prizes shown on the wheel while a spin is in flight
  const [spinningSnapshot, setSpinningSnapshot] = useState<PrizeItem[] | null>(null);
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [highlightedPrizeId, setHighlightedPrizeId] = useState<string | null>(null);
  const [winnerModalData, setWinnerModalData] = useState<{
    id: string;
    name: string;
    remainingCount: number;
  } | null>(null);

  const [managerOpen, setManagerOpen] = useState<boolean>(
    () => loadPrizesFromStorage().length === 0
  );
  const [error, setError] = useState<string | null>(null);

  const spinLockRef = useRef<boolean>(false);
  const pendingResultRef = useRef<PendingSpinResult | null>(null);

  function updatePrizes(nextPrizes: PrizeItem[]) {
    setPrizes(nextPrizes);
    savePrizesToStorage(nextPrizes);
  }

  function clearHistory() {
    setHistory([]);
    saveHistoryToStorage([]);
  }

  const activePrizes = useMemo(
    () => prizes.filter((p) => p.remainingCount > 0),
    [prizes]
  );

  const wheelPrizes = spinningSnapshot ?? activePrizes;

  const totalRemainingCount = useMemo(
    () => activePrizes.reduce((sum, p) => sum + p.remainingCount, 0),
    [activePrizes]
  );

  function fireConfetti() {
    const colors = ["#facc15", "#eab308", "#00529b", "#16a34a", "#f97316", "#ffffff"];
    confetti({
      particleCount: 95,
      spread: 75,
      origin: { y: 0.55 },
      colors,
    });
    setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0.15, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 0.85, y: 0.65 },
        colors,
      });
    }, 220);
  }

  function handleSpin() {
    if (spinLockRef.current || isSpinning) return;
    if (activePrizes.length === 0) {
      setError("Barabanda faol sovg'alar qolmadi. Yangi sovg'a qo'shing.");
      return;
    }

    const chosen = pickWeightedWinner(activePrizes);
    if (!chosen) {
      setError("Barabanda faol sovg'alar qolmadi.");
      return;
    }

    spinLockRef.current = true;
    setError(null);
    setHighlightedPrizeId(null);

    const currentWheel = [...activePrizes];
    setSpinningSnapshot(currentWheel);

    const winnerIdx = currentWheel.findIndex((p) => p.id === chosen.id);
    const nextRemaining = allowRepeat
      ? chosen.remainingCount
      : Math.max(0, chosen.remainingCount - 1);

    const historyItem: DrawHistoryItem = {
      id: generateId(),
      prizeId: chosen.id,
      prizeNameSnapshot: chosen.name,
      createdAt: new Date().toISOString(),
    };

    pendingResultRef.current = {
      winner: {
        id: chosen.id,
        name: chosen.name,
        initialCount: chosen.initialCount,
        remainingCount: nextRemaining,
      },
      history: historyItem,
    };

    const sliceAngle = 360 / currentWheel.length;
    const centerAngle = (winnerIdx + 0.5) * sliceAngle;
    const targetMod = (360 - centerAngle + 360) % 360;

    // CSPRNG-based subtle organic offset inside segment
    const maxOffset = Math.floor(Math.min(10, sliceAngle * 0.22));
    const safeOffset =
      currentWheel.length > 1 && maxOffset > 0
        ? cryptoRandomInt(maxOffset * 2 + 1) - maxOffset
        : 0;

    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (targetMod - currentMod + 360) % 360;
    const nextRotation = rotation + 6 * 360 + deltaMod + safeOffset;

    setIsSpinning(true);
    setRotation(nextRotation);
  }

  function handleSpinAnimationComplete() {
    const result = pendingResultRef.current;
    setIsSpinning(false);

    if (!result) {
      setSpinningSnapshot(null);
      spinLockRef.current = false;
      return;
    }

    setHighlightedPrizeId(result.winner.id);
    fireConfetti();

    const nextPrizes = prizes.map((p) =>
      p.id === result.winner.id
        ? {
            ...p,
            remainingCount: result.winner.remainingCount,
            updatedAt: new Date().toISOString(),
          }
        : p
    );
    const nextHistory = [result.history, ...history].slice(0, 100);

    setPrizes(nextPrizes);
    savePrizesToStorage(nextPrizes);
    setHistory(nextHistory);
    saveHistoryToStorage(nextHistory);

    setTimeout(() => {
      setWinnerModalData({
        id: result.winner.id,
        name: result.winner.name,
        remainingCount: result.winner.remainingCount,
      });
    }, 350);
  }

  function handleCloseWinnerModal() {
    setWinnerModalData(null);
    setHighlightedPrizeId(null);
    setSpinningSnapshot(null);
    pendingResultRef.current = null;
    spinLockRef.current = false;
  }

  return (
    <div className="min-h-dvh w-full flex flex-col">
      {/* Top Luxury Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-amber-400/15 bg-[#070b14]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <YecLogo size="sm" />
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-xl md:text-2xl font-bold tracking-[0.1em] bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent truncate">
                YEC LUCKY DRAW
              </h1>
              <p className="hidden sm:block text-xs text-slate-400">
                Rasmiy elektron baraban platformasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200">
              <PackageCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Qolgan: {totalRemainingCount} ta</span>
            </div>

            <button
              type="button"
              disabled={isSpinning}
              onClick={() => setManagerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-slate-900/80 px-3 py-2 text-xs sm:text-sm font-semibold text-amber-200 hover:bg-amber-500/15 disabled:opacity-50 transition cursor-pointer"
            >
              <Settings2 className="w-4 h-4 text-amber-400" />
              <span>Sovg&apos;alar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8">
        {error && (
          <div
            role="alert"
            className="mb-5 max-w-2xl mx-auto flex items-center gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-950/70 px-4 py-3 text-xs sm:text-sm text-rose-200"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Center Stage: 3D Drum + SPIN */}
          <section className="lg:col-span-7 xl:col-span-8 flex flex-col items-center justify-center py-2 sm:py-4">
            <div className="flex flex-col items-center text-center mb-4 sm:mb-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-[#0b1120]/80 px-3.5 py-1 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-amber-300 mb-2">
                <span>Omadli Baraban</span>
                <span className="text-amber-500">•</span>
                <span>{activePrizes.length} xil sovg&apos;a</span>
              </div>
            </div>

            <LuckyWheel3D
              prizes={wheelPrizes}
              rotation={rotation}
              isSpinning={isSpinning}
              highlightedPrizeId={highlightedPrizeId}
              onSpinComplete={handleSpinAnimationComplete}
            />

            {/* SPIN Button */}
            <div className="mt-6 sm:mt-8 w-full max-w-xs sm:max-w-sm flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || activePrizes.length === 0}
                className="w-full relative group inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 px-8 py-4 sm:py-4.5 text-base sm:text-lg font-extrabold tracking-[0.14em] text-slate-950 shadow-[0_14px_40px_rgba(245,158,11,0.42),inset_0_2px_2px_rgba(255,255,255,0.65)] hover:brightness-105 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {isSpinning ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>AYLANMOQDA...</span>
                  </>
                ) : (
                  <>
                    <RotateCw className="w-5 h-5 transition-transform group-hover:rotate-90 duration-300" />
                    <span>SPIN</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setAllowRepeat((prev) => !prev)}
                disabled={isSpinning}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                  allowRepeat
                    ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                    : "border-slate-700/70 bg-slate-900/70 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>
                  Takroriy tanlov: {allowRepeat ? "Yoqilgan" : "O'chirilgan"}
                </span>
              </button>

              {activePrizes.length === 0 && (
                <button
                  type="button"
                  onClick={() => setManagerOpen(true)}
                  className="text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
                >
                  Barabanga sovg&apos;a qo&apos;shish
                </button>
              )}
            </div>
          </section>

          {/* Right Sidebar: Remaining Prizes + Draw History */}
          <aside className="lg:col-span-5 xl:col-span-4 space-y-5">
            {/* Remaining Prizes Card */}
            <div className="rounded-3xl border border-amber-400/20 bg-[#0b1120]/80 backdrop-blur-xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    Qolgan sovg&apos;alar
                  </h2>
                </div>
                <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                  {totalRemainingCount} ta
                </span>
              </div>

              {prizes.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-400 py-4 text-center">
                  Hozircha sovg&apos;alar kiritilmagan.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {prizes.map((prize) => {
                    const pct =
                      prize.initialCount > 0
                        ? Math.round((prize.remainingCount / prize.initialCount) * 100)
                        : 0;
                    const depleted = prize.remainingCount === 0;

                    return (
                      <div
                        key={prize.id}
                        className={`rounded-2xl border p-3 transition ${
                          depleted
                            ? "border-slate-800/70 bg-slate-900/35 opacity-55"
                            : "border-slate-800 bg-slate-900/65"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
                            {prize.name}
                          </span>
                          {depleted ? (
                            <span className="shrink-0 rounded-full bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[11px] font-semibold text-rose-300">
                              Tugagan
                            </span>
                          ) : (
                            <span className="shrink-0 text-xs font-bold text-amber-300">
                              {prize.remainingCount}{" "}
                              <span className="text-slate-500 font-normal">
                                / {prize.initialCount}
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              depleted
                                ? "bg-slate-700"
                                : "bg-gradient-to-r from-amber-500 to-yellow-300"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Draw History Card */}
            <div className="rounded-3xl border border-amber-400/20 bg-[#0b1120]/80 backdrop-blur-xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    Yutuqlar tarixi
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{history.length} ta</span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={clearHistory}
                      title="Tarixni tozalash"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {history.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-400 py-5 text-center">
                  Hali birorta yutuq o&apos;ynalmagan.
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto pr-1">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="py-2 pr-2 font-semibold w-8">#</th>
                        <th className="py-2 px-2 font-semibold">Sovg&apos;a</th>
                        <th className="py-2 pl-2 font-semibold text-right">Sana</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-xs sm:text-sm">
                      {history.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-slate-900/40">
                          <td className="py-2.5 pr-2 text-slate-500 font-medium">
                            {history.length - idx}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-amber-100 break-words">
                            {item.prizeNameSnapshot}
                          </td>
                          <td className="py-2.5 pl-2 text-right text-[11px] sm:text-xs text-slate-400 whitespace-nowrap">
                            {formatDate(item.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Modals */}
      <WinnerModal winner={winnerModalData} onClose={handleCloseWinnerModal} />

      <PrizeManagerModal
        open={managerOpen}
        isFirstSetup={prizes.length === 0}
        prizes={prizes}
        onClose={() => setManagerOpen(false)}
        onPrizesUpdated={updatePrizes}
      />
    </div>
  );
}
