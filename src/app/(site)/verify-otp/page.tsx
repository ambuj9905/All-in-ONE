import type { Metadata } from "next";
import VerifyOtpForm from "@/components/VerifyOtpForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify OTP",
  description: "Enter the 6-digit code sent to your email to verify your ALL IN ONE account.",
  robots: { index: false, follow: false },
};

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; purpose?: string }>;
}) {
  const sp = await searchParams;
  const purpose = sp.purpose === "login" ? "login" : "signup";
  return <VerifyOtpForm initialIdentifier={sp.email || ""} purpose={purpose} />;
}
