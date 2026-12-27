import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignupForm from "@/components/SignupForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free ALL IN ONE wholesale account to order online and track your orders.",
};

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account");
  return <SignupForm />;
}
