"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, RefreshCw, Search, Trash2, UploadCloud } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { DataSourceBadge } from "@/components/StatusBadge";
import { useWorkspace } from "@/hooks/useWorkspace";
import { cn, formatDate } from "@/lib/format";
import { resumeService } from "@/services/resumeService";

export default function AnalysisHistoryPage() {
  const {
    history,
    settings,
    deleteHistoryRecord,
    syncHistoryFromServer,
    backendConnected,
    isHydrated,
    isAuthenticated,
  } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<"all" | "pdf" | "docx">("all");
  const [sortBy, setSortBy] = useState<"date" | "score">("date");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const pageSize = 10;
  const filteredHistory = history;

  const handleRefresh = useCallback(async () => {
    setError(null);
    setNotice(null);
    setIsRefreshing(true);
    try {
      const res = await resumeService.getHistoryPage({
        search: searchQuery.trim() || undefined,
        fileType: formatFilter === "all" ? undefined : formatFilter,
        sort: sortBy,
        order: "desc",
        page: currentPage,
        limit: pageSize,
      });
      syncHistoryFromServer(res.data.items);
      setTotalRecords(res.data.total);
      setNotice(
        res.isDemo
          ? "History refreshed from local Demo Mode store."
          : `Showing ${res.data.items.length} of ${res.data.total} analysis records.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh analysis history."
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [currentPage, formatFilter, pageSize, searchQuery, sortBy, syncHistoryFromServer]);

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      void handleRefresh();
    }
  }, [isHydrated, isAuthenticated, handleRefresh]);

  const handleDelete = async (id: string, fileName: string) => {
    setDeletingId(id);
    setError(null);
    setNotice(null);
    try {
      await deleteHistoryRecord(id);
      setTotalRecords((total) => Math.max(0, total - 1));
      if (history.length === 1 && currentPage > 1) setCurrentPage((page) => page - 1);
      setNotice(
        backendConnected
          ? `Deleted "${fileName}" from analysis history.`
          : `Removed "${fileName}" from local demo history.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete history entry.");
    } finally {
      setDeletingId(null);
    }
  };

  const rowPad = settings.compactTables ? "py-2" : "py-3";

  return (
    <DashboardShell
      title="Analysis History"
      description="Browse previous resume evaluations, scores, and job match history."
      actions={
        <>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-busy={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
            Refresh
          </button>
          <Link
            href="/upload"
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            New Analysis
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="mb-4 rounded-md border border-line bg-surface px-4 py-2.5 text-xs text-ink-secondary">
          {notice}
        </div>
      )}

      <div className="rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by file name or target role..."
              aria-label="Search analysis history"
              className="w-full rounded-md border border-line bg-canvas py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="format-filter" className="text-xs text-ink-muted">Format:</label>
            <select
              id="format-filter"
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value as "all" | "pdf" | "docx");
                setCurrentPage(1);
              }}
              className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
            >
              <option value="all">All formats</option>
              <option value="pdf">PDF</option>
              <option value="docx">DOCX</option>
            </select>
            <label htmlFor="history-sort" className="text-xs text-ink-muted">Sort:</label>
            <select
              id="history-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "date" | "score");
                setCurrentPage(1);
              }}
              className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
            >
              <option value="date">Latest date</option>
              <option value="score">Highest score</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <p className="text-[11px] text-ink-muted">
            {totalRecords === 0
              ? "No records"
              : `Page ${currentPage} · ${totalRecords} total records`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1 || isRefreshing}
              className="rounded-md border border-line px-2.5 py-1 text-xs text-ink disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage * pageSize >= totalRecords || isRefreshing}
              className="rounded-md border border-line px-2.5 py-1 text-xs text-ink disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

        {isRefreshing && history.length > 0 && (
          <p role="status" className="mt-3 flex items-center gap-2 text-[11px] text-ink-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
            Refreshing analysis history...
          </p>
        )}

        <div className="mt-4 overflow-x-auto">
          {isRefreshing && history.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-ink-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              <span>Loading history records...</span>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-ink-secondary">
                {history.length === 0
                  ? "No resume analyses saved yet."
                  : "No analysis records match your filter."}
              </p>
              <Link
                href="/upload"
                className="mt-2 inline-block text-xs font-medium text-accent hover:underline"
              >
                Upload a resume to create a new report
              </Link>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="pb-2.5 font-medium">Resume File</th>
                  <th className="pb-2.5 font-medium">Target Role</th>
                  <th className="pb-2.5 font-medium">Date</th>
                  <th className="pb-2.5 font-medium">Score</th>
                  <th className="pb-2.5 font-medium">ATS</th>
                  <th className="pb-2.5 font-medium">Job Match</th>
                  <th className="pb-2.5 font-medium">Source</th>
                  <th className="pb-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredHistory.map((item) => (
                  <tr key={item.id}>
                    <td className={cn(rowPad, "font-medium text-ink")}>
                      {item.fileName}
                      <span className="ml-2 rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] uppercase text-ink-muted">
                        {item.fileType}
                      </span>
                    </td>
                    <td className={cn(rowPad, "text-ink-secondary")}>{item.targetRole}</td>
                    <td className={cn(rowPad, "font-mono text-ink-secondary")}>
                      {formatDate(item.analyzedAt)}
                    </td>
                    <td className={cn(rowPad, "font-mono font-semibold text-ink tabular-nums")}>
                      {item.overallScore}/100
                    </td>
                    <td className={cn(rowPad, "font-mono text-ink-secondary tabular-nums")}>
                      {item.atsScore}/100
                    </td>
                    <td className={cn(rowPad, "text-ink-secondary")}>
                      {item.lastJobMatchScore !== undefined ? (
                        <span className="font-mono text-ink tabular-nums">
                          {item.lastJobMatchScore}%{" "}
                          <span className="font-sans text-ink-muted">
                            ({item.lastMatchedJobTitle})
                          </span>
                        </span>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </td>
                    <td className={rowPad}>
                      <DataSourceBadge isDemo={item.isDemoData} />
                    </td>
                    <td className={cn(rowPad, "text-right")}>
                      <div className="inline-flex items-center gap-3">
                        <Link
                          href={`/analysis?id=${encodeURIComponent(item.id)}`}
                          className="font-medium text-accent hover:underline"
                        >
                          View report
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.fileName)}
                          disabled={deletingId === item.id}
                          aria-busy={deletingId === item.id}
                          className="inline-flex items-center gap-1 text-red-700 hover:underline disabled:opacity-50 dark:text-red-400"
                          aria-label={`Delete ${item.fileName}`}
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          {deletingId === item.id ? "Deleting" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!backendConnected && (
          <p className="mt-4 border-t border-line pt-3 text-[11px] text-ink-muted">
            Note: Deleting items in Demo Mode updates browser state only. Persistent deletion across
            devices requires <code className="font-mono">DELETE /api/resume/:id</code> on the backend.
          </p>
        )}
      </div>
    </DashboardShell>
  );
}
