import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { LuxuryBackdrop } from "@/components/LuxuryBackdrop";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSessionFromCookies();
  if (session) {
    redirect("/");
  }

  return (
    <main className="relative min-h-dvh w-full flex items-center justify-center px-4 py-8">
      <LuxuryBackdrop />
      <LoginForm />
    </main>
  );
}
