import { cn, getScoreTone } from "@/lib/format";

interface ScoreCardProps {
  label: string;
  score: number;
  maxScore?: number;
  subtitle?: string;
  showBar?: boolean;
  className?: string;
}

export function ScoreCard({
  label,
  score,
  maxScore = 100,
  subtitle,
  showBar = true,
  className,
}: ScoreCardProps) {
  const normalized = Math.max(0, Math.min(100, Math.round((score / maxScore) * 100)));
  const tone = getScoreTone(normalized);

  return (
    <div
      className={cn(
        "rounded-lg border border-line bg-surface/90 p-4 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-ink-secondary">{label}</span>
        <span
          className={cn(
            "rounded border px-1.5 py-0.5 text-[11px] font-medium",
            tone.bgClass,
            tone.textClass,
            tone.borderClass
          )}
        >
          {tone.label}
        </span>
      </div>

      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums">
          {score}
        </span>
        <span className="font-mono text-xs text-ink-muted">/ {maxScore}</span>
      </div>

      {showBar && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-sm bg-subtle">
          <div
            className={cn("h-full transition-all duration-300", tone.barClass)}
            style={{ width: `${normalized}%` }}
          />
        </div>
      )}

      {subtitle && (
        <p className="mt-2 text-xs text-ink-muted leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
