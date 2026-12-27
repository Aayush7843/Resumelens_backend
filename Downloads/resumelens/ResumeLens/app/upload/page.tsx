"use client";

import Link from "next/link";
import { CheckCircle2, FileText } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ResumeUploader } from "@/components/ResumeUploader";

export default function UploadResumePage() {
  return (
    <DashboardShell
      title="Upload Resume"
      description="Select a PDF or DOCX resume to validate and submit for structured assessment."
      actions={
        <Link
          href="/analysis"
          className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors"
        >
          View Active Report
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ResumeUploader />
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">Pre-upload checklist</h2>
            <ul className="mt-3 space-y-2.5 text-xs text-ink-secondary">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Use selectable text PDF or standard DOCX rather than scanned images.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Keep file size under 5 MB for fast parsing.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Include standard headings (Education, Experience, Projects, Skills).</span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <FileText className="h-4 w-4 text-ink-secondary" />
              <span>Backend Integration Note</span>
            </div>
            <p className="mt-2 text-xs text-ink-secondary leading-relaxed">
              This page sends <code className="font-mono">multipart/form-data</code> to{" "}
              <code className="font-mono">POST /api/resume/upload</code> followed by{" "}
              <code className="font-mono">POST /api/resume/analyze</code> when{" "}
              <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code> is configured. Actual
              PDF/DOCX text extraction depends on your teammate&apos;s backend parser.
            </p>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
