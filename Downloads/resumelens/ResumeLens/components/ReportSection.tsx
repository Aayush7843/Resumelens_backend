"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { SectionFeedback } from "@/types/resume";
import { CheckStatusBadge } from "./StatusBadge";
import { cn } from "@/lib/format";

export function ReportSection({
  section,
  defaultExpanded = true,
}: {
  section: SectionFeedback;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="rounded-lg border border-line bg-surface">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-subtle/50 transition-colors"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3 min-w-0">
          {expanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-ink">{section.sectionName}</h3>
            <p className="mt-0.5 truncate text-xs text-ink-secondary">{section.summary}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-sm font-semibold text-ink tabular-nums">
            {section.score}/100
          </span>
          <CheckStatusBadge status={section.status} />
        </div>
      </button>

      {expanded && (
        <div className={cn("border-t border-line px-5 py-4 grid gap-5 md:grid-cols-2")}>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Observations
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-ink-secondary">
              {section.observations.map((obs, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-muted" />
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Recommended Actions
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-ink">
              {section.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
