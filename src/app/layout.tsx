import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./globals.css";
import { SiteShell } from "../components/SiteShell";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "J Nova Systems",
  description:
    "Product engineering partner for web, mobile, SaaS, UI/UX, APIs, and cloud delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="font-[family-name:var(--font-sans)]">
        <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#07090d] text-slate-100">
          <SiteShell>{children}</SiteShell>
        </div>
      </body>
    </html>
  );
}
