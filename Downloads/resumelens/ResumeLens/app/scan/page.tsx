import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PublicQuickScan } from "@/components/PublicQuickScan";

export default function PublicScanPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Public Resume Scan
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Evaluate ATS readiness, missing keywords, and optional job description alignment
              without creating an account.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-1.5 text-xs text-ink-secondary">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>Free academic tool · No plans or paywalls</span>
          </div>
        </div>

        <PublicQuickScan />
      </main>
    </div>
  );
}
