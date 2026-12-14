import type { DrawHistoryItem, PrizeItem } from "@/types/raffle";

const PRIZES_STORAGE_KEY = "yec_lucky_drum_prizes_v1";
const HISTORY_STORAGE_KEY = "yec_lucky_drum_history_v1";

/**
 * Cryptographically secure uniform random integer in [0, maxExclusive)
 * using Web Crypto API with rejection sampling (no modulo bias).
 */
export function cryptoRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error("maxExclusive must be a positive integer");
  }
  if (maxExclusive === 1) return 0;

  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buf = new Uint32Array(1);

  while (true) {
    globalThis.crypto.getRandomValues(buf);
    if (buf[0] < limit) {
      return buf[0] % maxExclusive;
    }
  }
}

/**
 * Picks a winning prize using CSPRNG weighted by remainingCount.
 */
export function pickWeightedWinner(activePrizes: PrizeItem[]): PrizeItem | null {
  const eligible = activePrizes.filter((p) => p.remainingCount > 0);
  if (eligible.length === 0) return null;

  const totalWeight = eligible.reduce((sum, p) => sum + p.remainingCount, 0);
  if (totalWeight <= 0) return null;

  let roll = cryptoRandomInt(totalWeight);
  for (const prize of eligible) {
    if (roll < prize.remainingCount) {
      return prize;
    }
    roll -= prize.remainingCount;
  }

  return eligible[eligible.length - 1];
}

export function generateId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function loadPrizesFromStorage(): PrizeItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PRIZES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePrizesToStorage(prizes: PrizeItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRIZES_STORAGE_KEY, JSON.stringify(prizes));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadHistoryFromStorage(): DrawHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryToStorage(history: DrawHistoryItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}
