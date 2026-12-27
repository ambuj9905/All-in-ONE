import type { Metadata } from "next";
import { ForgotForm } from "@/components/PasswordForms";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your ALL IN ONE wholesale account password.",
};

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
