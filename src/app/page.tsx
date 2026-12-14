import { prisma } from "@/lib/prisma";
import { getVisitorSessionId } from "@/lib/visitor-session";
import { LuxuryBackdrop } from "@/components/LuxuryBackdrop";
import { LuckyDrumDashboard } from "@/components/LuckyDrumDashboard";
import type { DrawHistoryItem, PrizeItem } from "@/types/raffle";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sessionId = await getVisitorSessionId();

  let initialPrizes: PrizeItem[] = [];
  let initialHistory: DrawHistoryItem[] = [];

  if (sessionId) {
    try {
      const [prizes, history] = await Promise.all([
        prisma.prize.findMany({
          where: { sessionId },
          orderBy: { createdAt: "asc" },
        }),
        prisma.drawHistory.findMany({
          where: { sessionId },
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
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
      console.error("Failed to load visitor dashboard data:", error);
    }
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
