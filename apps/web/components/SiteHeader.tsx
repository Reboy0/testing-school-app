"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { CartBadge } from "@/components/CartBadge";
import { ThemeToggle } from "@/components/ThemeToggle";

export function SiteHeader() {
  const router = useRouter();
  const { profile, loading, signOut } = useSession();

  async function onSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <a href="/" className="text-sm font-semibold tracking-tight text-text">
            School App
          </a>
          {/* Beside the wordmark rather than in the navigation: it changes how
              the whole application looks, not where you are in it. */}
          <ThemeToggle />
        </div>
        <nav className="flex items-center gap-4 text-sm text-text-muted">
          {/* The shop and the cart are there for everyone, signed in or not,
              and neither waits on the session: a visitor browsing while the
              session resolves must not watch the navigation appear late. */}
          <a href="/catalogue" className="hover:text-accent">
            Catalogue
          </a>
          <CartBadge />
          {loading ? (
            // Placeholders rather than nothing: the session request can take
            // up to a minute against a sleeping API, and an empty space for
            // that long reads as a finished page. Sized like the links they
            // stand in for, so the header does not jump when the real nav
            // arrives.
            <div
              data-testid="nav-skeleton"
              aria-hidden="true"
              className="flex items-center gap-4 py-1.5"
            >
              <span className="h-4 w-10 animate-pulse rounded bg-surface-muted motion-reduce:animate-none" />
              <span className="h-4 w-16 animate-pulse rounded bg-surface-muted motion-reduce:animate-none" />
            </div>
          ) : profile ? (
            <>
              <a href="/reports/uap" className="hover:text-accent">
                Reports
              </a>
              {/* The name is the way to the account: it carries the profile
                  and, since they were merged, the addresses with it. */}
              <a href="/profile" className="text-text hover:text-accent">
                {profile.name}
              </a>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center rounded-md border border-border px-3 py-1.5 text-sm font-medium text-text transition-colors hover:text-accent"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <a href="/login" className="hover:text-accent">
                Login
              </a>
              <a href="/register" className="hover:text-accent">
                Register
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
