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
  searchParams: Promise<{ identifier?: string; email?: string; purpose?: string; message?: string }>;
}) {
  const sp = await searchParams;
  const purpose = sp.purpose === "login" ? "login" : "signup";
  return (
    <VerifyOtpForm
      initialIdentifier={sp.identifier || sp.email || ""}
      purpose={purpose}
      initialMessage={sp.message || ""}
    />
  );
}
