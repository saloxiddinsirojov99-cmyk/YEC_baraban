import crypto from "node:crypto";
import type { PrismaClient } from "@prisma/client";

export class NoPrizesAvailableError extends Error {
  constructor(message = "Barabanda faol sovg'alar qolmadi") {
    super(message);
    this.name = "NoPrizesAvailableError";
  }
}

export interface SpinResult {
  winner: {
    id: string;
    name: string;
    initialCount: number;
    remainingCount: number;
  };
  history: {
    id: string;
    prizeId: string | null;
    prizeNameSnapshot: string;
    createdAt: Date;
  };
}

interface LockedPrizeRow {
  id: string;
  name: string;
  initialCount: number;
  remainingCount: number;
}

export async function executeAtomicSpin(
  prisma: PrismaClient,
  sessionId: string,
  allowRepeat = false
): Promise<SpinResult> {
  return prisma.$transaction(async (tx) => {
    // Lock active prize rows for THIS visitor session only
    const activePrizes = await tx.$queryRaw<LockedPrizeRow[]>`
      SELECT "id", "name", "initialCount", "remainingCount"
      FROM "Prize"
      WHERE "sessionId" = ${sessionId} AND "remainingCount" > 0
      ORDER BY "createdAt" ASC
      FOR UPDATE
    `;

    if (activePrizes.length === 0) {
      throw new NoPrizesAvailableError();
    }

    // Cryptographically secure uniform random selection across active segments
    const winnerIndex = crypto.randomInt(0, activePrizes.length);
    const chosen = activePrizes[winnerIndex];

    const updated = allowRepeat
      ? chosen
      : await tx.prize.update({
          where: { id: chosen.id },
          data: {
            remainingCount: {
              decrement: 1,
            },
          },
        });

    if (updated.remainingCount < 0) {
      throw new NoPrizesAvailableError("Sovg'a soni tugagan");
    }

    const history = await tx.drawHistory.create({
      data: {
        sessionId,
        prizeId: updated.id,
        prizeNameSnapshot: updated.name,
      },
    });

    return {
      winner: {
        id: updated.id,
        name: updated.name,
        initialCount: updated.initialCount,
        remainingCount: updated.remainingCount,
      },
      history,
    };
  });
}
