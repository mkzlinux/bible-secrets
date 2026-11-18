import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { getCurrentUser } from "@/lib/supabase/server";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["500", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Bible Secrets", template: "%s · Bible Secrets" },
  description:
    "Bible Secrets with Tinotenda Gwiriri — teaching series, deep Bible study tools, Secrets+ animations and Bible games.",
};

export const viewport: Viewport = {
  themeColor: "#07070b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  const account = user
    ? { email: user.email ?? "", name: (user.user_metadata?.full_name as string | undefined) ?? null }
    : null;
  return (
    <html lang="en" className={`${inter.variable} ${cinzel.variable}`}>
      <body className="min-h-dvh antialiased">
        <SiteHeader account={account} />
        <main className="pb-tabbar">{children}</main>
        <MobileTabBar />
      </body>
    </html>
  );
}
