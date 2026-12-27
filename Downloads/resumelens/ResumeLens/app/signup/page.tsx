"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useWorkspace } from "@/hooks/useWorkspace";
import { getRouteLabel, getSafeRedirectPath } from "@/lib/format";
import { authService } from "@/services/authService";
import { HttpApiError, isBackendConfigured } from "@/services/api";

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = getSafeRedirectPath(rawRedirect);
  const { setAuthenticatedSession, claimScanIntoWorkspace } = useWorkspace();
  const backendConnected = isBackendConfigured();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [otp, setOtp] = useState("");
  const [resendAvailableAt, setResendAvailableAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const resendSeconds = resendAvailableAt
    ? Math.max(0, Math.ceil((resendAvailableAt - now) / 1000))
    : 0;

  useEffect(() => {
    if (!resendAvailableAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [resendAvailableAt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!backendConnected) {
      setError("Email verification requires a connected backend. Demo signup is disabled.");
      return;
    }

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please confirm the account agreement checkbox to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        targetRole: targetRole.trim() || "Software Engineer",
      });
      setEmail(res.data.email);
      setAwaitingVerification(true);
      setOtp("");
      setPassword("");
      setConfirmPassword("");
      setResendAvailableAt(Date.now() + res.data.resendAfterSeconds * 1000);
      setNotice(
        res.data.alreadyPending
          ? "A verification is already in progress. Enter the code sent earlier or resend it when the countdown ends."
          : "A 6-digit verification code was sent to your email."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.verifyOtp({ email: email.trim(), otp });
      setAuthenticatedSession(res.data.user);
      const urlObj = new URL(safeRedirect, "http://localhost");
      await claimScanIntoWorkspace(urlObj.searchParams.get("id"));
      router.push(safeRedirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify this code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setNotice(null);
    setIsLoading(true);
    try {
      const res = await authService.resendOtp({ email: email.trim() });
      setResendAvailableAt(Date.now() + res.data.resendAfterSeconds * 1000);
      setNotice("A new verification code was sent to your email.");
    } catch (err) {
      if (err instanceof HttpApiError) {
        const retryAfterSeconds = Number(err.details?.retryAfterSeconds?.[0]);
        if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
          setResendAvailableAt(Date.now() + retryAfterSeconds * 1000);
        }
      }
      setError(err instanceof Error ? err.message : "Unable to resend the verification code.");
    } finally {
      setIsLoading(false);
    }
  };

  const returnToRegistration = () => {
    setAwaitingVerification(false);
    setOtp("");
    setError(null);
    setNotice(null);
    setResendAvailableAt(null);
  };

  console.log("API URL:", process.env.NEXT_PUBLIC_API_BASE_URL);
  console.log("Backend configured:", isBackendConfigured());

  const loginHref = rawRedirect
    ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
    : "/login";

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <BrandMark href="/" />
            <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Save analysis reports and compare drafts over time.
            </p>
          </div>
          <ThemeToggle />
        </div>

        {rawRedirect && (
          <div className="mb-4 flex items-start gap-2 rounded-md border border-accent-border bg-accent-soft/60 px-3 py-2.5 text-xs text-ink">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            <span>
              Create an account or sign in to continue to{" "}
              <strong>{getRouteLabel(safeRedirect)}</strong>.
            </span>
          </div>
        )}

        <div className="rounded-lg border border-line bg-surface p-6">
          <form
            onSubmit={awaitingVerification ? handleVerifyOtp : handleSubmit}
            className="space-y-4"
            noValidate
          >
            {awaitingVerification ? (
              <div className="space-y-4">
                <div className="rounded-md border border-accent-border bg-accent-soft/60 px-3 py-3 text-sm text-ink">
                  Enter the 6-digit code sent to <strong>{email}</strong>.
                </div>
                <div>
                  <label htmlFor="signup-otp" className="block text-xs font-medium text-ink">
                    Email verification code
                  </label>
                  <input
                    id="signup-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    aria-label="6-digit email verification code"
                    className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-3 text-center font-mono text-lg tracking-[0.4em] text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary" aria-live="polite">
                    {resendSeconds > 0 ? `Resend available in ${resendSeconds}s` : "Didn't receive a code?"}
                  </span>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isLoading || resendSeconds > 0}
                    className="font-medium text-accent hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Resend code
                  </button>
                </div>
                <button
                  type="button"
                  onClick={returnToRegistration}
                  className="w-full text-center text-xs text-ink-secondary hover:text-ink"
                >
                  Use a different email
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-medium text-ink">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-xs font-medium text-ink">
                    Email address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.edu"
                    className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="signup-role" className="block text-xs font-medium text-ink">
                    Target role <span className="text-ink-muted">(optional)</span>
                  </label>
                  <input
                    id="signup-role"
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Frontend Developer"
                    className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-xs font-medium text-ink">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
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

                <div>
                  <label htmlFor="signup-confirm" className="block text-xs font-medium text-ink">
                    Confirm password
                  </label>
                  <input
                    id="signup-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <label className="flex items-start gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-line text-accent focus:ring-accent"
                  />
                  <span>
                    I understand that uploaded resume files are processed to generate an analysis and my
                    saved reports are associated with my account.
                  </span>
                </label>
              </>
            )}

            {notice && (
              <div
                role="status"
                className="rounded-md border border-accent-border bg-accent-soft/60 px-3 py-2 text-xs text-ink"
              >
                {notice}
              </div>
            )}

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
              disabled={
                isLoading ||
                !backendConnected ||
                (awaitingVerification && otp.length !== 6)
              }
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {awaitingVerification ? "Verify email and create account" : "Create account"}
            </button>
          </form>

          {!backendConnected && (
            <p className="mt-4 border-t border-line pt-3 text-center text-[11px] text-ink-muted">
              Email verification requires a connected backend and configured email delivery.
            </p>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-ink-secondary">
          Already have an account?{" "}
          <Link href={loginHref} className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-secondary">
          Loading registration...
        </div>
      }
    >
      <SignupFormContent />
    </Suspense>
  );
}
