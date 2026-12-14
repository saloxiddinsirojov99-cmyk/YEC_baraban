"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Save, X, Loader2, Gift, Sparkles } from "lucide-react";
import type { PrizeItem } from "@/types/raffle";

interface PrizeManagerModalProps {
  open: boolean;
  isFirstSetup: boolean;
  prizes: PrizeItem[];
  onClose: () => void;
  onPrizesUpdated: (nextPrizes: PrizeItem[]) => void;
}

interface DraftRow {
  tempId: string;
  name: string;
  count: string;
}

export function PrizeManagerModal({
  open,
  isFirstSetup,
  prizes,
  onClose,
  onPrizesUpdated,
}: PrizeManagerModalProps) {
  const [drafts, setDrafts] = useState<DraftRow[]>([
    { tempId: "1", name: "3x4 GILAM", count: "4" },
    { tempId: "2", name: "2x3 GILAM", count: "3" },
    { tempId: "3", name: "1.5x2 GILAM", count: "2" },
    { tempId: "4", name: "JOYNAMOZ", count: "5" },
  ]);
  const [newName, setNewName] = useState("");
  const [newCount, setNewCount] = useState("1");
  const [editingCounts, setEditingCounts] = useState<Record<string, string>>({});
  const [editingNames, setEditingNames] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addDraftRow() {
    setDrafts((prev) => [
      ...prev,
      { tempId: String(Date.now() + Math.random()), name: "", count: "1" },
    ]);
  }

  function removeDraftRow(tempId: string) {
    setDrafts((prev) => (prev.length > 1 ? prev.filter((r) => r.tempId !== tempId) : prev));
  }

  async function handleSaveInitialSetup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleaned = drafts
      .map((d) => ({ name: d.name.trim(), count: Number(d.count) }))
      .filter((d) => d.name.length > 0);

    if (cleaned.length === 0) {
      setError("Kamida bitta sovg'a nomini kiriting.");
      return;
    }

    for (const item of cleaned) {
      if (!Number.isInteger(item.count) || item.count < 1) {
        setError(`"${item.name}" uchun count kamida 1 bo'lishi kerak.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/prizes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prizes: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Saqlashda xatolik yuz berdi.");
        setSubmitting(false);
        return;
      }

      onPrizesUpdated([...prizes, ...(data.prizes || [])]);
      setSubmitting(false);
      onClose();
    } catch {
      setError("Server bilan aloqa xatosi.");
      setSubmitting(false);
    }
  }

  async function handleAddSingle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = newName.trim();
    const parsedCount = Number(newCount);

    if (!trimmed) {
      setError("Sovg'a nomini kiriting.");
      return;
    }
    if (!Number.isInteger(parsedCount) || parsedCount < 1) {
      setError("Count kamida 1 bo'lishi kerak.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/prizes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, count: parsedCount }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Sovg'a qo'shishda xatolik.");
        setSubmitting(false);
        return;
      }
      onPrizesUpdated([...prizes, ...(data.prizes || [])]);
      setNewName("");
      setNewCount("1");
      setSubmitting(false);
    } catch {
      setError("Server bilan aloqa xatosi.");
      setSubmitting(false);
    }
  }

  async function handleUpdatePrize(id: string) {
    setError(null);
    const current = prizes.find((p) => p.id === id);
    const name = (editingNames[id] ?? current?.name ?? "").trim();
    const count = Number(editingCounts[id] ?? current?.remainingCount ?? 0);

    if (!name) {
      setError("Sovg'a nomi bo'sh bo'lmasligi kerak.");
      return;
    }
    if (!Number.isInteger(count) || count < 0) {
      setError("Count 0 yoki undan katta butun son bo'lishi kerak.");
      return;
    }

    setSavingId(id);
    try {
      const res = await fetch(`/api/prizes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, remainingCount: count }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Yangilashda xatolik.");
        setSavingId(null);
        return;
      }
      onPrizesUpdated(prizes.map((p) => (p.id === id ? data.prize : p)));
      setSavingId(null);
    } catch {
      setError("Server bilan aloqa xatosi.");
      setSavingId(null);
    }
  }

  async function handleDeletePrize(id: string) {
    setError(null);
    setSavingId(id);
    try {
      const res = await fetch(`/api/prizes/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "O'chirishda xatolik.");
        setSavingId(null);
        return;
      }
      onPrizesUpdated(prizes.filter((p) => p.id !== id));
      setSavingId(null);
    } catch {
      setError("Server bilan aloqa xatosi.");
      setSavingId(null);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md"
          onClick={() => {
            if (!isFirstSetup) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[90dvh] flex flex-col rounded-3xl border border-amber-400/35 bg-[#0b1120] shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-800/80 bg-slate-900/60">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Gift className="w-4 h-4 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">
                    {isFirstSetup ? "Sovg'alarni kiritish" : "Sovg'alarni boshqarish"}
                  </h2>
                  <p className="text-xs text-slate-400 truncate">
                    Har bir sovg&apos;a barabanda 1 ta segment sifatida ko&apos;rinadi
                  </p>
                </div>
              </div>
              {!isFirstSetup && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Yopish"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-2.5 text-xs sm:text-sm text-rose-200">
                  {error}
                </div>
              )}

              {isFirstSetup ? (
                <form onSubmit={handleSaveInitialSetup} className="space-y-3">
                  <div className="grid grid-cols-[1fr_92px_40px] gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300/80 px-1">
                    <span>Sovg&apos;a nomi</span>
                    <span>Soni (Count)</span>
                    <span />
                  </div>

                  <div className="space-y-2.5">
                    {drafts.map((row) => (
                      <div
                        key={row.tempId}
                        className="grid grid-cols-[1fr_84px_38px] sm:grid-cols-[1fr_96px_40px] gap-2 items-center"
                      >
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) =>
                            setDrafts((prev) =>
                              prev.map((r) =>
                                r.tempId === row.tempId ? { ...r, name: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Masalan: 3x4 GILAM"
                          className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                        />
                        <input
                          type="number"
                          min={1}
                          max={10000}
                          value={row.count}
                          onChange={(e) =>
                            setDrafts((prev) =>
                              prev.map((r) =>
                                r.tempId === row.tempId ? { ...r, count: e.target.value } : r
                              )
                            )
                          }
                          className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2.5 text-sm text-center text-white focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="button"
                          onClick={() => removeDraftRow(row.tempId)}
                          aria-label="Qatorni o'chirish"
                          className="h-10 w-10 rounded-xl border border-slate-700/70 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addDraftRow}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 py-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yana sovg&apos;a qo&apos;shish</span>
                  </button>

                  <div className="pt-3 border-t border-slate-800/80">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 px-5 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-[0_10px_25px_rgba(245,158,11,0.3)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saqlanmoqda...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Saqlash va Barabanni Boshlash</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Add single prize form */}
                  <form onSubmit={handleAddSingle} className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                      Yangi sovg&apos;a qo&apos;shish
                    </p>
                    <div className="grid grid-cols-[1fr_80px_auto] gap-2">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Sovg'a nomi..."
                        className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="number"
                        min={1}
                        max={10000}
                        value={newCount}
                        onChange={(e) => setNewCount(e.target.value)}
                        className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 px-2.5 py-2.5 text-sm text-center text-white focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50 transition cursor-pointer"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">Qo&apos;shish</span>
                      </button>
                    </div>
                  </form>

                  {/* Existing prizes list */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Mavjud sovg&apos;alar ({prizes.length})
                    </p>
                    {prizes.length === 0 ? (
                      <p className="text-sm text-slate-500 py-4 text-center">
                        Hozircha sovg&apos;alar yo&apos;q.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {prizes.map((p) => {
                          const isBusy = savingId === p.id;
                          return (
                            <div
                              key={p.id}
                              className="grid grid-cols-[1fr_72px_36px_36px] sm:grid-cols-[1fr_84px_38px_38px] gap-2 items-center rounded-2xl border border-slate-800 bg-slate-900/50 p-2"
                            >
                              <input
                                type="text"
                                value={editingNames[p.id] ?? p.name}
                                onChange={(e) =>
                                  setEditingNames((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-700/70 bg-slate-950/70 px-2.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
                              />
                              <input
                                type="number"
                                min={0}
                                max={10000}
                                value={editingCounts[p.id] ?? String(p.remainingCount)}
                                onChange={(e) =>
                                  setEditingCounts((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-700/70 bg-slate-950/70 px-2 py-2 text-xs sm:text-sm text-center text-amber-300 font-semibold focus:outline-none focus:border-amber-400"
                              />
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdatePrize(p.id)}
                                title="Saqlash"
                                className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 flex items-center justify-center disabled:opacity-50 transition cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Save className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeletePrize(p.id)}
                                title="O'chirish"
                                className="h-9 w-9 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 flex items-center justify-center disabled:opacity-50 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
