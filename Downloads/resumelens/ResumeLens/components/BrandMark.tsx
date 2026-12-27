import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  compact?: boolean;
}

export function BrandMark({ href = "/", compact = false }: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 text-ink hover:opacity-90 transition-opacity"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-accent-border bg-accent-soft text-accent">
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.25"
            y="1.75"
            width="11.5"
            height="12.5"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M5 5.25H11M5 8H11M5 10.75H8.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-sm font-semibold tracking-tight text-ink">
          ResumeLens
        </span>
      )}
    </Link>
  );
}
