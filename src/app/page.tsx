import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LuxuryBackdrop } from "@/components/LuxuryBackdrop";
import { LuckyDrumDashboard } from "@/components/LuckyDrumDashboard";
import type { DrawHistoryItem, PrizeItem } from "@/types/raffle";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  let initialPrizes: PrizeItem[] = [];
  let initialHistory: DrawHistoryItem[] = [];

  try {
    const [prizes, history] = await Promise.all([
      prisma.prize.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.drawHistory.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    ]);

    initialPrizes = prizes.map((p) => ({
      id: p.id,
      name: p.name,
      initialCount: p.initialCount,
      remainingCount: p.remainingCount,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

    initialHistory = history.map((h) => ({
      id: h.id,
      prizeId: h.prizeId,
      prizeNameSnapshot: h.prizeNameSnapshot,
      createdAt: h.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load initial dashboard data:", error);
  }

  return (
    <div className="relative min-h-dvh w-full">
      <LuxuryBackdrop />
      <LuckyDrumDashboard
        initialPrizes={initialPrizes}
        initialHistory={initialHistory}
      />
    </div>
  );
}
