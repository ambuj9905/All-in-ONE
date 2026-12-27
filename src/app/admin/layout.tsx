import type { Metadata } from "next";
import "../admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | ALL IN ONE Admin" },
  description: "ALL IN ONE store administration.",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
