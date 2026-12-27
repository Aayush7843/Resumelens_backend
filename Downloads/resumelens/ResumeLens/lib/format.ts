export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
}

export function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return isoString;
  }
}

export function getScoreTone(score: number): {
  label: string;
  textClass: string;
  bgClass: string;
  barClass: string;
  borderClass: string;
  strokeHex: string;
} {
  if (score >= 80) {
    return {
      label: "Strong",
      textClass: "text-emerald-700 dark:text-emerald-400",
      bgClass: "bg-emerald-50 dark:bg-emerald-950/40",
      barClass: "bg-emerald-600 dark:bg-emerald-500",
      borderClass: "border-emerald-200 dark:border-emerald-900",
      strokeHex: "var(--chart-emerald)",
    };
  }
  if (score >= 65) {
    return {
      label: "Needs Polish",
      textClass: "text-amber-700 dark:text-amber-400",
      bgClass: "bg-amber-50 dark:bg-amber-950/40",
      barClass: "bg-amber-500",
      borderClass: "border-amber-200 dark:border-amber-900",
      strokeHex: "var(--chart-amber)",
    };
  }
  return {
    label: "Needs Work",
    textClass: "text-red-700 dark:text-red-400",
    bgClass: "bg-red-50 dark:bg-red-950/40",
    barClass: "bg-red-600 dark:bg-red-500",
    borderClass: "border-red-200 dark:border-red-900",
    strokeHex: "var(--chart-red)",
  };
}

export function getSafeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

const PROTECTED_ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Dashboard Overview",
  "/upload": "Resume Upload",
  "/analysis": "Full Resume Analysis Report",
  "/skills": "Skills Analysis",
  "/improvement": "Resume Improvement",
  "/job-match": "Job Description Matching",
  "/history": "Analysis History",
  "/profile": "Profile",
  "/settings": "Settings",
};

export function getRouteLabel(path: string): string {
  const basePath = path.split("?")[0];
  return PROTECTED_ROUTE_LABELS[basePath] ?? "Workspace";
}
