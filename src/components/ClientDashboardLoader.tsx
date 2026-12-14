"use client";

import dynamic from "next/dynamic";

const LuckyDrumDashboard = dynamic(
  () => import("@/components/LuckyDrumDashboard").then((mod) => mod.LuckyDrumDashboard),
  { ssr: false }
);

export function ClientDashboardLoader() {
  return <LuckyDrumDashboard />;
}
