import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your ALL IN ONE wholesale account with an OTP on your email.",
};

function googleConfigured(): boolean {
  return Boolean((process.env.GOOGLE_CLIENT_ID || "").trim() && (process.env.GOOGLE_CLIENT_SECRET || "").trim());
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/account");
  const sp = await searchParams;
  const google = googleConfigured();
  const initialError =
    sp.error === "google" && google
      ? "Google sign-in could not be completed. Please try again, or sign in with OTP below."
      : "";
  return <LoginForm initialError={initialError} googleEnabled={google} />;
}
