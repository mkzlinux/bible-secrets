import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/layout/Logo";
import { FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { pageArt } from "@/lib/content/art";
import { supabaseEnv } from "@/lib/supabase/env";
import { safeRedirectPath } from "@/lib/supabase/redirect";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in" };

interface Props {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const nextPath = safeRedirectPath(next);
  if (await getCurrentUser()) redirect(nextPath);
  const backdrop = pageArt("login");

  return (
    <div className="relative grid min-h-[100dvh] place-items-center px-4 py-24">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(124,58,237,0.35),transparent_60%),radial-gradient(60%_40%_at_50%_100%,rgba(217,180,90,0.18),transparent_70%)]"
      >
        {backdrop && (
          // eslint-disable-next-line @next/next/no-img-element -- static generated art
          <img src={backdrop} alt="" className="size-full object-cover opacity-60 animate-kenburns" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-bg/30" />
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-line bg-elev/80 p-6 shadow-2xl backdrop-blur md:p-8">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <h1 className="text-center font-display text-2xl font-bold">Unlock the full library</h1>
        <p className="mt-2 text-center text-sm text-muted">
          Free account. Every teaching series, beyond the first {FREE_ITEMS_PER_SERIES} parts.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-danger/10 p-3 text-sm text-danger">
            That sign-in link didn&apos;t work. Please try again.
          </p>
        )}
        {supabaseEnv() ? (
          <LoginForm next={nextPath} />
        ) : (
          <p className="mt-6 rounded-lg border border-line bg-card p-4 text-sm text-muted">
            Accounts are being set up. Sign-in will open here shortly — meanwhile, enjoy the free parts of every series.
          </p>
        )}
      </div>
    </div>
  );
}
