import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Cormorant_Garamond, Inter } from "next/font/google";
import { BackdropProvider } from "@/components/cinematic/BackdropProvider";
import { CatalogProvider } from "@/components/cinematic/CatalogProvider";
import { DetailSheet } from "@/components/cinematic/DetailSheet";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCatalog } from "@/lib/content/catalog";
import { toTitleSummary } from "@/lib/content/summary";
import { driveConfigured } from "@/lib/drive/client";
import { getCurrentUser } from "@/lib/supabase/server";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const bebas = Bebas_Neue({ variable: "--font-bebas", subsets: ["latin"], weight: "400", display: "swap" });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500"],
  style: ["italic"],
  display: "swap",
});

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
  const [user, catalog] = await Promise.all([getCurrentUser(), getCatalog()]);
  const driveOn = driveConfigured();
  const titles = catalog.series.map((s) => toTitleSummary(s, driveOn));
  const account = user
    ? { email: user.email ?? "", name: (user.user_metadata?.full_name as string | undefined) ?? null }
    : null;

  return (
    <html lang="en" className={`${inter.variable} ${bebas.variable} ${cormorant.variable}`}>
      <body className="min-h-dvh antialiased">
        <BackdropProvider>
          <CatalogProvider titles={titles} signedIn={Boolean(user)}>
            <SiteHeader account={account} />
            <main className="relative z-10 pb-tabbar">{children}</main>
            <SiteFooter />
            <MobileTabBar />
            <DetailSheet />
          </CatalogProvider>
        </BackdropProvider>
      </body>
    </html>
  );
}
