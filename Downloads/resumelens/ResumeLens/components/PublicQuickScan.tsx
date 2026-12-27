"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/data/demoResumes";
import { useWorkspace } from "@/hooks/useWorkspace";
import { cn, formatBytes } from "@/lib/format";
import { resumeService } from "@/services/resumeService";
import { shareService } from "@/services/shareService";
import { QuickReport, ShareLink } from "@/types/resume";
import { ScoreRing } from "./AnalysisChart";
import { DataSourceBadge, PriorityBadge } from "./StatusBadge";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "docx"];
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function PublicQuickScan() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    isAuthenticated,
    backendConnected,
    addAnalyzedReport,
    lastQuickScan,
    setLastQuickScan,
  } = useWorkspace();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState("Frontend Software Engineer");
  const [showJobDescription, setShowJobDescription] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [isClaimingReport, setIsClaimingReport] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [quickReport, setQuickReport] = useState<QuickReport | null>(lastQuickScan);
  const [shareLink, setShareLink] = useState<ShareLink | null>(null);
  const [isCreatingShare, setIsCreatingShare] = useState(false);
  const [isRevokingShare, setIsRevokingShare] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    setQuickReport(lastQuickScan);
  }, [lastQuickScan]);

  const validateFile = (file: File): string | null => {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const hasValidExt = ALLOWED_EXTENSIONS.includes(ext);
    const hasValidMime = file.type === "" || ALLOWED_MIME_TYPES.includes(file.type);

    if (!hasValidExt || !hasValidMime) {
      return "Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) file.";
    }
    if (file.size === 0) {
      return "The selected file is empty (0 bytes). Please choose a valid resume.";
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `File size (${formatBytes(file.size)}) exceeds the 5 MB limit.`;
    }
    return null;
  };

  const handleFileSelection = (file: File | undefined) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setUploadProgress(0);
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      setSelectedFile(null);
      setErrorMessage(validationError);
      return;
    }

    setSelectedFile(file);
  };

  const handleLoadSampleFile = () => {
    const sampleBlob = new Blob(["Sample Resume PDF placeholder for Demo Mode testing"], {
      type: "application/pdf",
    });
    const sampleFile = new File([sampleBlob], "Aarav_Sharma_Frontend_Resume.pdf", {
      type: "application/pdf",
    });
    setErrorMessage(null);
    setStatusMessage("Sample PDF loaded for quick demonstration.");
    setSelectedFile(sampleFile);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelection(e.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setErrorMessage(null);
    setStatusMessage(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRunScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage("Select or drop a PDF/DOCX resume first.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setShareLink(null);
    setShareError(null);
    setCopyError(null);
    setIsScanning(true);
    setUploadProgress(10);

    try {
      const res = await resumeService.quickScan({
        file: selectedFile,
        targetRole,
        jobDescription: showJobDescription ? jobDescription : "",
        onProgress: (pct) => setUploadProgress(pct),
      });

      setQuickReport(res.data);
      setLastQuickScan(res.data);
      setStatusMessage(
        res.isDemo
          ? `Quick scan complete for "${selectedFile.name}" (Demo Mode sample feedback).`
          : `Quick scan complete for "${selectedFile.name}".`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to scan resume. Please try again."
      );
      setUploadProgress(0);
    } finally {
      setIsScanning(false);
    }
  };

  const handleResetScan = () => {
    setQuickReport(null);
    setLastQuickScan(null);
    setShareLink(null);
    setShareError(null);
    setCopyError(null);
    setStatusMessage(null);
    setUploadProgress(0);
  };

  const handleUnlockFullReport = async () => {
    if (!quickReport) return;
    if (isAuthenticated) {
      if (backendConnected) {
        setIsClaimingReport(true);
        try {
          const result = await resumeService.claimPublicScan(quickReport.id);
          addAnalyzedReport(result.data);
          router.push(`/analysis?id=${encodeURIComponent(result.data.id)}`);
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : "Could not save this scan to your account.");
        } finally {
          setIsClaimingReport(false);
        }
      } else {
        addAnalyzedReport(quickReport.fullReportDraft);
        router.push(`/analysis?id=${encodeURIComponent(quickReport.id)}`);
      }
      return;
    }

    const target = `/analysis?id=${encodeURIComponent(quickReport.id)}`;
    router.push(`/login?redirect=${encodeURIComponent(target)}`);
  };

  const handleGenerateShareLink = async () => {
    if (!quickReport) return;
    setShareError(null);
    setIsCreatingShare(true);
    try {
      const res = await shareService.createShareLink(quickReport.fullReportDraft);
      setShareLink(res.data);
    } catch (err) {
      setShareError(
        err instanceof Error ? err.message : "Could not create the share link. Please try again."
      );
    } finally {
      setIsCreatingShare(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!shareLink) return;
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(shareLink.url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      setCopyError("Clipboard access is unavailable. Please copy the link manually.");
    }
  };

  const handleRevokeShareLink = async () => {
    if (!shareLink) return;
    setShareError(null);
    setIsRevokingShare(true);
    try {
      await shareService.revokeShareLink(shareLink);
      setShareLink(null);
      setStatusMessage("The share link has been revoked.");
    } catch (error) {
      setShareError(error instanceof Error ? error.message : "Could not revoke the share link.");
    } finally {
      setIsRevokingShare(false);
    }
  };

  return (
    <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
      {/* Scanner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-subtle/50 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-accent-border bg-accent-soft text-accent">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink">Public Quick Resume Scan</h2>
            <p className="text-xs text-ink-muted">
              No account required · Upload PDF or DOCX for instant ATS &amp; readiness feedback
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DataSourceBadge isDemo={!backendConnected} />
          {quickReport && (
            <button
              type="button"
              onClick={handleResetScan}
              className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
            >
              Scan Another
            </button>
          )}
        </div>
      </div>

      {!quickReport ? (
        <form onSubmit={handleRunScan} className="p-5 sm:p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="public-target-role" className="block text-xs font-semibold text-ink">
                Target Role
              </label>
              <input
                id="public-target-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Frontend Software Engineer"
                className="mt-1.5 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-end">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-canvas px-3 py-2">
                <span className="text-xs text-ink-secondary">
                  Need a test file for demo evaluation?
                </span>
                <button
                  type="button"
                  onClick={handleLoadSampleFile}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Load sample PDF
                </button>
              </div>
            </div>
          </div>

          {/* Drag-and-Drop Zone */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => handleFileSelection(e.target.files?.[0])}
              className="sr-only"
              aria-label="Upload resume PDF or DOCX"
            />

            {!selectedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors",
                  isDragging
                    ? "border-accent bg-accent-soft/40"
                    : "border-line-strong bg-canvas hover:border-ink-muted"
                )}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-accent shadow-card">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-ink">
                  Drag and drop your resume here
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Supports PDF (.pdf) and Word (.docx) up to 5 MB
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 rounded-md border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-subtle transition-colors"
                >
                  Select Resume File
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-line bg-canvas p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-accent">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{selectedFile.name}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        {formatBytes(selectedFile.size)} ·{" "}
                        {selectedFile.name.split(".").pop()?.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isScanning}
                      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      disabled={isScanning}
                      className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-surface px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>

                {uploadProgress > 0 && (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-ink-secondary">
                      <span>
                        {uploadProgress < 100
                          ? "Validating & uploading file..."
                          : "Preparing quick analysis..."}
                      </span>
                      <span className="font-mono tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-sm bg-subtle"
                      role="progressbar"
                      aria-label="Resume scan progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={uploadProgress}
                    >
                      <div
                        className="h-full bg-accent transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Optional Job Description Toggle */}
          <div className="rounded-lg border border-line bg-canvas">
            <button
              type="button"
              onClick={() => setShowJobDescription((prev) => !prev)}
              aria-expanded={showJobDescription}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-ink hover:bg-subtle/50 transition-colors"
            >
              <span>
                Add optional Job Description{" "}
                <span className="font-normal text-ink-muted">
                  (unlocks Job Match score in quick scan)
                </span>
              </span>
              {showJobDescription ? (
                <ChevronUp className="h-4 w-4 text-ink-muted" />
              ) : (
                <ChevronDown className="h-4 w-4 text-ink-muted" />
              )}
            </button>

            {showJobDescription && (
              <div className="border-t border-line p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="public-jd-input" className="text-xs font-medium text-ink">
                    Job Description / Requirements
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setJobDescription(SAMPLE_JOB_DESCRIPTIONS[0].description)
                    }
                    className="text-[11px] font-medium text-accent hover:underline"
                  >
                    Fill sample Frontend JD
                  </button>
                </div>
                <textarea
                  id="public-jd-input"
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job posting requirements here to compare keywords..."
                  className="w-full rounded-md border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none leading-relaxed"
                />
              </div>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && !errorMessage && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-ink-muted">
              {backendConnected
                ? "Connected to live backend analysis API."
                : "Demo Mode: Client-side file checks run locally; results show sample analysis."}
            </p>
            <button
              type="submit"
              disabled={!selectedFile || isScanning}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              {isScanning && <Loader2 className="h-4 w-4 animate-spin" />}
              {isScanning ? "Scanning Resume..." : "Run Quick Analysis"}
            </button>
          </div>
        </form>
      ) : (
        /* Quick Analysis Results Preview */
        <div className="p-5 sm:p-6 space-y-6">
          {/* File + Score Banner */}
          <div className="flex flex-col gap-5 rounded-lg border border-line bg-canvas p-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink">{quickReport.fileName}</span>
                <DataSourceBadge isDemo={quickReport.isDemoData} />
              </div>
              <p className="text-xs text-ink-secondary">
                Target role: <strong className="text-ink">{quickReport.targetRole}</strong> ·{" "}
                <span className="font-mono">{formatBytes(quickReport.fileSizeBytes)}</span> ·{" "}
                {quickReport.fileType.toUpperCase()}
              </p>
              <p className="text-xs text-ink-muted">
                {quickReport.isDemoData
                  ? "Quick preview generated in Demo Mode. Sign in to inspect section-by-section diagnostics and bullet rewrites."
                  : "Quick summary complete. Sign in to inspect the full report and save to your history."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 shrink-0">
              <ScoreRing score={quickReport.overallScore} label="Overall Score" size={78} />
              <ScoreRing score={quickReport.atsScore} label="ATS Score" size={78} />
              {quickReport.jobMatchScore !== undefined && (
                <ScoreRing score={quickReport.jobMatchScore} label="Job Match" size={78} />
              )}
            </div>
          </div>

          {/* Conditional Job Match Summary (ONLY when job description was provided) */}
          {quickReport.jobMatchScore !== undefined && (
            <div className="rounded-lg border border-accent-border bg-accent-soft/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Job Description Match Summary
                </h3>
                <span className="font-mono text-xs font-semibold text-ink">
                  {quickReport.jobMatchScore}% Match
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-medium text-ink-muted">Matched Keywords</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(quickReport.matchedJobKeywords ?? []).slice(0, 6).map((kw) => (
                      <span
                        key={kw}
                        className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-ink-muted">Missing from Job Description</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(quickReport.missingJobKeywords ?? []).slice(0, 6).map((kw) => (
                      <span
                        key={kw}
                        className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Top Improvement Issues */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <h3 className="text-sm font-semibold text-ink">Top Improvement Issues</h3>
              <div className="space-y-2.5">
                {quickReport.topIssues.map((issue, idx) => (
                  <div
                    key={idx}
                    className="rounded-md border border-line bg-canvas p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">{issue.title}</span>
                      <PriorityBadge priority={issue.priority} />
                    </div>
                    <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                      {issue.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              {/* Missing Keywords */}
              <div className="rounded-md border border-line bg-canvas p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Important Missing Keywords
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {quickReport.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Weak Action Verbs */}
              <div className="rounded-md border border-line bg-canvas p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Weak Action Verbs Detected
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-ink-secondary">
                  {quickReport.weakActionVerbs.map((item, idx) => (
                    <li key={idx} className="font-mono text-[11px]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Formatting Issues & Missing Achievements */}
              <div className="rounded-md border border-line bg-canvas p-4 space-y-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Formatting Issues
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary">
                    {quickReport.formattingIssues.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line pt-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Missing Achievements
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary">
                    {quickReport.missingAchievements.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* General Suggestions */}
          <div className="rounded-md border border-line bg-canvas p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              General Improvement Suggestions
            </h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2 text-xs text-ink-secondary">
              {quickReport.generalSuggestions.map((sug, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Share & Unlock Actions */}
          {(shareError || copyError) && (
            <div
              role="alert"
              className="mb-3 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              {shareError || copyError}
            </div>
          )}
          <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleGenerateShareLink}
                disabled={isCreatingShare}
                className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-50 transition-colors"
              >
                {isCreatingShare ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                Shareable Preview Link
              </button>

              {shareLink && (
                <div className="flex items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs">
                  <span className="max-w-[180px] truncate font-mono text-[11px] text-ink-secondary">
                    {shareLink.url}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-accent hover:bg-accent-soft"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                  <Link
                    href={`/preview/${encodeURIComponent(shareLink.id)}`}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-ink hover:underline"
                    title="Open public preview"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleRevokeShareLink}
                    disabled={isRevokingShare}
                    aria-label="Revoke share link"
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-red-700 hover:underline disabled:opacity-50 dark:text-red-400"
                  >
                    {isRevokingShare ? "Revoking…" : "Revoke"}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleUnlockFullReport}
              disabled={isClaimingReport}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
            >
              {isClaimingReport && <Loader2 className="h-4 w-4 animate-spin" />}
              {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
              <span>
                {isAuthenticated
                  ? "Open Complete Analysis Report"
                  : "Sign in to View Complete Report"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
