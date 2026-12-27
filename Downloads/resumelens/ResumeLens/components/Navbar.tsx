"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, Menu, X } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { BrandMark } from "./BrandMark";
import { AuthLink } from "./AuthLink";
import { ThemeToggle } from "./ThemeToggle";
import { PalettePicker } from "./PalettePicker";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isHydrated, isAuthenticated, signOutUser, user } = useWorkspace();

  const handleSignOut = async () => {
    await signOutUser();
    setMobileOpen(false);
  };

  return (
    <header className="navbar-glass sticky top-0 z-30">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <BrandMark href="/" />
          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-ink-secondary" aria-label="Main navigation">
            <Link href="/#public-scan" className="hover:text-ink transition-colors">
              Quick Scan
            </Link>
            <Link href="/#how-it-works" className="hover:text-ink transition-colors">
              How it works
            </Link>
            <Link href="/#features" className="hover:text-ink transition-colors">
              Features
            </Link>
            <Link href="/#ats-guide" className="hover:text-ink transition-colors">
              ATS Guide
            </Link>
            <Link href="/#privacy" className="hover:text-ink transition-colors">
              Privacy
            </Link>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          <PalettePicker />
          <ThemeToggle />

          {isHydrated && isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-md px-3 py-1.5 text-[13px] font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
              >
                {user.fullName.split(" ")[0]}&apos;s Workspace
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[13px] font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
              <Link
                href="/upload"
                className="rounded-md bg-accent px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-accent-hover transition-colors"
              >
                Upload Resume
              </Link>
            </>
          ) : (
            <>
              <AuthLink
                href="/dashboard"
                className="rounded-md px-3 py-1.5 text-[13px] font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
              >
                Dashboard
              </AuthLink>
              <Link
                href="/login"
                className="rounded-md border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-subtle transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/scan"
                className="rounded-md bg-accent px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-accent-hover transition-colors"
              >
                Scan Resume
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <PalettePicker />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md border border-line p-1.5 text-ink-secondary hover:bg-subtle hover:text-ink"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1.5 text-sm" aria-label="Mobile navigation">
            <Link
              href="/#public-scan"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2.5 py-2 text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              Quick Scan
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2.5 py-2 text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              How it works
            </Link>
            <Link
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2.5 py-2 text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              Features
            </Link>
            <Link
              href="/#ats-guide"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2.5 py-2 text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              ATS Guide
            </Link>
            <Link
              href="/#privacy"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2.5 py-2 text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              Privacy
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
              {isHydrated && isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md border border-line px-3 py-2 text-center text-sm font-medium text-ink hover:bg-subtle"
                  >
                    Open Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-md border border-line px-3 py-2 text-center text-sm font-medium text-ink-secondary hover:bg-subtle"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md border border-line px-3 py-2 text-center text-sm font-medium text-ink hover:bg-subtle"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/scan"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md bg-accent px-3 py-2 text-center text-sm font-medium text-white hover:bg-accent-hover"
                  >
                    Scan Resume Free
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
