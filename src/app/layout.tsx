import type { Metadata, Viewport } from "next";
import { Playfair_Display, Manrope } from "next/font/google";
import "./globals.css";
import "./compact.css";
import "./compact-mobile.css";
import "./arte.css";
import { StoreProvider } from "@/components/StoreProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["500", "600", "700"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ALL IN ONE | Wholesale Household, Kitchen, Festive & Everyday Products",
    template: "%s | ALL IN ONE Wholesale",
  },
  description:
    "ALL IN ONE is a wholesale partner for retailers, resellers and shop owners. Shop 767 products across 39 categories — Diwali and pooja items, bottles and tumblers, lunch boxes, household helpers, stationery, fans, smart watches and more — with clear prices, and order 1 piece or more.",
  keywords: [
    "wholesale India",
    "wholesale diwali diya",
    "wholesale bottles and tumblers",
    "wholesale lunch boxes",
    "wholesale household products",
    "wholesale stationery",
    "ALL IN ONE wholesale",
    "bulk buy online",
    "wholesale catalogue",
  ],
  applicationName: "ALL IN ONE Wholesale",
  authors: [{ name: "ALL IN ONE Wholesale Co." }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "ALL IN ONE Wholesale",
    title: "ALL IN ONE | Quality that sells. Prices that work.",
    description:
      "One wholesale catalogue with 39 categories and 767 products — from diyas and bottles to lunch boxes, household helpers, stationery and packing boxes.",
    images: [{ url: "/images/catalogue/swastik-diya-gold-silver-german-silver.webp", width: 440, height: 440, alt: "ALL IN ONE wholesale collection" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ALL IN ONE | Wholesale that works for your business",
    description: "Wholesale household, kitchen, festive and everyday products across 39 categories.",
    images: ["/images/catalogue/swastik-diya-gold-silver-german-silver.webp"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#2a1912",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('aio_theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.setAttribute('data-theme','dark')}}catch(e){}" }} />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
