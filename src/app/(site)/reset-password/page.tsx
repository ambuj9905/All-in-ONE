import type { Metadata } from "next";
import { ResetForm } from "@/components/PasswordForms";

export const metadata: Metadata = {
  title: "Set a New Password",
  description: "Choose a new password for your ALL IN ONE wholesale account.",
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const sp = await searchParams;
  return <ResetForm token={sp.token || ""} />;
}
