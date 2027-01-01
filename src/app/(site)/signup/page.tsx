import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignupForm from "@/components/SignupForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free ALL IN ONE wholesale account with your mobile number and email OTP.",
};

function googleConfigured(): boolean {
  return Boolean((process.env.GOOGLE_CLIENT_ID || "").trim() && (process.env.GOOGLE_CLIENT_SECRET || "").trim());
}

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account");
  return <SignupForm googleEnabled={googleConfigured()} />;
}
