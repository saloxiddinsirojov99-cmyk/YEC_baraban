export interface PrizeItem {
  id: string;
  name: string;
  initialCount: number;
  remainingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DrawHistoryItem {
  id: string;
  prizeId: string | null;
  prizeNameSnapshot: string;
  createdAt: string;
}
