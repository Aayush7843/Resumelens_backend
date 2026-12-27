"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/data/demoResumes";
import { cn, formatBytes } from "@/lib/format";
import { resumeService } from "@/services/resumeService";
import { useWorkspace } from "@/hooks/useWorkspace";
import { ResumeFileFormat } from "@/types/resume";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ["pdf", "docx"];
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function ResumeUploader() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hasEditedTargetRole = useRef(false);
  const { backendConnected, addAnalyzedReport, user } = useWorkspace();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState(user.targetRole || "Frontend Software Engineer");
  const [showJobDescription, setShowJobDescription] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!hasEditedTargetRole.current && user.targetRole) {
      setTargetRole(user.targetRole);
    }
  }, [user.targetRole]);

  const validateFile = (file: File): string | null => {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const hasValidExt = ALLOWED_EXTENSIONS.includes(ext);
    const hasValidMime = file.type === "" || ALLOWED_MIME_TYPES.includes(file.type);

    if (!hasValidExt || !hasValidMime) {
      return "Unsupported file type. Please select a PDF (.pdf) or Word (.docx) document.";
    }
    if (file.size === 0) {
      return "The selected file is empty (0 bytes). Please choose a valid resume document.";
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

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelection(file);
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

  const handleReplaceClick = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyzeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage("Please choose a PDF or DOCX resume file before analyzing.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsSubmitting(true);
    setUploadProgress(10);

    try {
      const uploadRes = await resumeService.uploadResume(selectedFile, (pct) => {
        setUploadProgress(pct);
      });

      const ext = (
        selectedFile.name.split(".").pop()?.toLowerCase() === "docx" ? "docx" : "pdf"
      ) as ResumeFileFormat;

      const analysisRes = await resumeService.analyzeResume({
        resumeId: uploadRes.data.resumeId,
        fileName: uploadRes.data.fileName,
        fileSizeBytes: uploadRes.data.fileSizeBytes,
        fileType: ext,
        targetRole,
        jobDescription: showJobDescription ? jobDescription : undefined,
      });

      addAnalyzedReport(analysisRes.data);
      setStatusMessage(
        analysisRes.isDemo
          ? `Demo report prepared for "${selectedFile.name}". Redirecting to report view...`
          : `Analysis complete for "${selectedFile.name}". Redirecting to report view...`
      );

      setTimeout(() => {
        router.push(`/analysis?id=${encodeURIComponent(analysisRes.data.id)}`);
      }, 650);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Upload or analysis failed. Please verify the file and try again.";
      setErrorMessage(message);
      setUploadProgress(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleAnalyzeSubmit} className="space-y-6">
      <div className="rounded-lg border border-line bg-surface p-5 space-y-4 shadow-card">
        <div>
          <label htmlFor="target-role-input" className="block text-xs font-semibold text-ink">
            Target Role / Job Title
          </label>
          <p className="mt-0.5 text-xs text-ink-muted">
            Used to benchmark relevant technical skills and missing keywords.
          </p>
          <input
            id="target-role-input"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g., Frontend Software Engineer, Data Analyst, Backend Developer"
            className="mt-2 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-ink">Resume Document</span>
          <p className="mt-0.5 text-xs text-ink-muted">
            Accepted formats: PDF (.pdf) or Word (.docx), maximum 5 MB. Actual server parsing depends on backend format support.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
            className="sr-only"
            aria-label="Select resume file"
          />

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              role="region"
              aria-label="Resume file drop area. Use the Browse Files button to select a PDF or DOCX file."
              className={cn(
                "mt-2 flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors",
                isDragging
                  ? "border-accent bg-accent-soft/40"
                  : "border-line-strong bg-canvas hover:border-ink-muted"
              )}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">
                Drag and drop your resume here
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                PDF or DOCX up to 5 MB
              </p>
              <button
                type="button"
                onClick={handleReplaceClick}
                className="mt-4 rounded-md border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors"
              >
                Browse Files
              </button>
            </div>
          ) : (
            <div className="mt-2 rounded-lg border border-line bg-canvas p-4">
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
                    onClick={handleReplaceClick}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    disabled={isSubmitting}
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
                    <span>{uploadProgress < 100 ? "Uploading document..." : "Running analysis..."}</span>
                    <span className="font-mono tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-sm bg-subtle"
                    role="progressbar"
                    aria-label="Resume analysis progress"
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

        {/* Optional Job Description */}
        <div className="rounded-lg border border-line bg-canvas">
          <button
            type="button"
            onClick={() => setShowJobDescription((prev) => !prev)}
            aria-expanded={showJobDescription}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium text-ink hover:bg-subtle/50 transition-colors"
          >
            <span>
              Include optional Job Description{" "}
              <span className="font-normal text-ink-muted">(adds JD match to report)</span>
            </span>
            {showJobDescription ? (
              <ChevronUp className="h-4 w-4 text-ink-muted" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-muted" />
            )}
          </button>

          {showJobDescription && (
            <div className="border-t border-line p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="private-jd-input" className="text-xs font-medium text-ink">
                  Target Job Description
                </label>
                <button
                  type="button"
                  onClick={() => setJobDescription(SAMPLE_JOB_DESCRIPTIONS[0].description)}
                  className="text-[11px] font-medium text-accent hover:underline"
                >
                  Fill sample Frontend JD
                </button>
              </div>
              <textarea
                id="private-jd-input"
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job requirements to automatically include job match analysis..."
                className="w-full rounded-md border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none leading-relaxed"
              />
            </div>
          )}
        </div>

        {!backendConnected && (
          <div className="rounded-md border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
            <strong>Demo Mode active:</strong> No backend API URL is configured in{" "}
            <code className="font-mono">.env.local</code>. File validation runs for real in your
            browser, and submitting will display a clearly labeled <strong>DEMO DATA</strong> report
            for testing the workflow.
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
          <button
            type="submit"
            disabled={!selectedFile || isSubmitting}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? "Analyzing Resume..." : "Analyze Resume"}
          </button>
        </div>
      </div>
    </form>
  );
}
