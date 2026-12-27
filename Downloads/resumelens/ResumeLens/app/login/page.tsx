"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useWorkspace } from "@/hooks/useWorkspace";
import { getRouteLabel, getSafeRedirectPath } from "@/lib/format";
import { authService } from "@/services/authService";
import { ENABLE_DEMO_FALLBACK, isBackendConfigured } from "@/services/api";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = getSafeRedirectPath(rawRedirect);
  const { setAuthenticatedSession, claimScanIntoWorkspace } = useWorkspace();
  const backendConnected = isBackendConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.login({ email: email.trim(), password, rememberMe });
      setAuthenticatedSession(res.data.user);
      const urlObj = new URL(safeRedirect, "http://localhost");
      await claimScanIntoWorkspace(urlObj.searchParams.get("id"));
      router.push(safeRedirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await authService.login({
        email: "aarav.sharma@example.edu",
        password: "demo-password",
        rememberMe: true,
      });
      setAuthenticatedSession(res.data.user);
      const urlObj = new URL(safeRedirect, "http://localhost");
      await claimScanIntoWorkspace(urlObj.searchParams.get("id"));
      router.push(safeRedirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start demo session.");
    } finally {
      setIsLoading(false);
    }
  };

  const signupHref = rawRedirect
    ? `/signup?redirect=${encodeURIComponent(safeRedirect)}`
    : "/signup";

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <BrandMark href="/" />
            <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink">
              Sign in to your workspace
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Access resume upload, full analysis reports, and job matching.
            </p>
          </div>
          <ThemeToggle />
        </div>

        {rawRedirect && (
          <div className="mb-4 flex items-start gap-2 rounded-md border border-accent-border bg-accent-soft/60 px-3 py-2.5 text-xs text-ink">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            <span>
              Sign in required to access <strong>{getRouteLabel(safeRedirect)}</strong>.
            </span>
          </div>
        )}

        <div className="rounded-lg border border-line bg-surface p-6">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-ink">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.edu"
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-ink">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-md border border-line bg-surface py-2 pl-3 pr-9 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-ink-secondary">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-line text-accent focus:ring-accent"
              />
              Keep me signed in on this device
            </label>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </button>
          </form>

          {!backendConnected && ENABLE_DEMO_FALLBACK && (
            <div className="mt-4 border-t border-line pt-4">
              <button
                type="button"
                onClick={handleDemoSignIn}
                disabled={isLoading}
                className="w-full rounded-md border border-line-strong bg-canvas px-3 py-2 text-xs font-medium text-ink hover:bg-subtle transition-colors"
              >
                Continue with Demo Account
              </button>
              <p className="mt-2 text-center text-[11px] text-ink-muted">
                Backend API is not connected yet; demo login opens local sample data.
              </p>
            </div>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-ink-secondary">
          Don&apos;t have an account?{" "}
          <Link href={signupHref} className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-secondary">
          Loading sign in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
