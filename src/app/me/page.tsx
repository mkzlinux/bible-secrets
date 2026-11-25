import type { Metadata } from "next";
import Link from "next/link";
import { ProfileLibrary } from "@/components/browse/ProfileLibrary";
import { PageBackdrop } from "@/components/media/PageBackdrop";
import { FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  return (
    <div>
      <PageBackdrop page="login" eyebrow="Your Bible Secrets" title="Profile" />
      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-4 lg:px-12">
        <section className="flex flex-wrap items-center gap-4 rounded-3xl border border-white/10 bg-surface/70 p-5 backdrop-blur">
          <div className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-accent font-display text-3xl text-black">
            {(user?.email ?? "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            {user ? (
              <>
                <p className="truncate font-semibold">{user.email}</p>
                <p className="text-sm text-success">Full library unlocked</p>
              </>
            ) : (
              <>
                <p className="font-semibold">You&apos;re browsing as a guest</p>
                <p className="text-sm text-ink-muted">
                  The first {FREE_ITEMS_PER_SERIES} parts of every series are free. Sign in to unlock everything.
                </p>
              </>
            )}
          </div>
          {user ? (
            <form action="/auth/signout" method="post">
              <button type="submit" className="h-11 rounded-lg border border-white/20 px-4 text-sm font-semibold hover:border-white/60">
                Sign out
              </button>
            </form>
          ) : (
            <Link
              href="/login?next=/me"
              className="inline-flex h-11 items-center rounded-lg bg-brand px-5 text-sm font-bold text-black hover:bg-brand-strong"
            >
              Sign in
            </Link>
          )}
        </section>
        <ProfileLibrary />
      </div>
    </div>
  );
}
