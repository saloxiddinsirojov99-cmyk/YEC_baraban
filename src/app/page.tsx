import { LuxuryBackdrop } from "@/components/LuxuryBackdrop";
import { ClientDashboardLoader } from "@/components/ClientDashboardLoader";

export default function HomePage() {
  return (
    <div className="relative min-h-dvh w-full">
      <LuxuryBackdrop />
      <ClientDashboardLoader />
    </div>
  );
}
