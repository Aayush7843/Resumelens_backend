"use client";

import React, { Component, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, FileText, ScanSearch, Sparkles } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";

const HeroResume3DCanvas = dynamic(() => import("./HeroResume3DCanvas"), {
  ssr: false,
  loading: () => <ResumeVisualFallback statusLabel="Initializing 3D preview..." />,
});

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ResumeVisualFallback({ statusLabel }: { statusLabel?: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center p-4">
      <div className="relative w-full max-w-[330px] rounded-xl border border-line bg-surface p-5 shadow-elevated">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-soft text-accent">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-ink">ATS Document Model</p>
              <p className="text-[11px] text-ink-muted">Single-column structure</p>
            </div>
          </div>
          <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            84 ATS
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          <div className="h-2.5 w-2/3 rounded bg-accent/20" />
          <div className="h-2 w-full rounded bg-subtle" />
          <div className="h-2 w-5/6 rounded bg-subtle" />
          <div className="pt-2 flex flex-wrap gap-1.5">
            {["React", "TypeScript", "Next.js", "REST APIs"].map((tag) => (
              <span
                key={tag}
                className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-md border border-line bg-canvas px-3 py-2 text-[11px]">
          <span className="flex items-center gap-1.5 font-medium text-ink-secondary">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {statusLabel ?? "Interactive ATS Layer"}
          </span>
          <span className="font-mono text-accent">78/100</span>
        </div>
      </div>
    </div>
  );
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function HeroResume3D() {
  const { settings, isHydrated } = useWorkspace();
  const [webglSupported, setWebglSupported] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(true);

  useEffect(() => {
    setWebglSupported(detectWebGLSupport());

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener("change", onMotionChange);

    const widthQuery = window.matchMedia("(min-width: 640px)");
    setIsDesktopViewport(widthQuery.matches);
    const onWidthChange = (e: MediaQueryListEvent) => setIsDesktopViewport(e.matches);
    widthQuery.addEventListener("change", onWidthChange);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      widthQuery.removeEventListener("change", onWidthChange);
    };
  }, []);

  const isDark = (() => {
    if (!isHydrated) return false;
    if (settings.theme === "dark") return true;
    if (settings.theme === "light") return false;
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  })();

  const shouldRender3D = isHydrated && webglSupported && isDesktopViewport;

  return (
    <div
      className="relative h-[340px] sm:h-[400px] w-full overflow-hidden rounded-xl border border-line bg-surface shadow-card"
      aria-label="Interactive 3D illustration of a structured ATS resume analysis"
    >
      {/* Subtle architectural grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(var(--border-strong) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Top HUD Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-line bg-surface/85 px-4 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-xs font-medium text-ink">
          <ScanSearch className="h-3.5 w-3.5 text-accent" />
          <span>ATS Structural Inspection</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-secondary">
            <Sparkles className="h-2.5 w-2.5 text-accent" />
            {shouldRender3D ? "3D Interactive" : "Preview"}
          </span>
        </div>
      </div>

      {/* 3D Canvas or Graceful Fallback */}
      <div className="relative h-[calc(100%-41px)] w-full">
        {shouldRender3D ? (
          <WebGLErrorBoundary fallback={<ResumeVisualFallback />}>
            <HeroResume3DCanvas isDark={isDark} reducedMotion={reducedMotion} />
          </WebGLErrorBoundary>
        ) : (
          <ResumeVisualFallback
            statusLabel={
              !isDesktopViewport
                ? "Lightweight mobile preview"
                : !webglSupported
                  ? "WebGL fallback preview"
                  : "ATS Layer Preview"
            }
          />
        )}

        {/* Bottom subtle annotation */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-ink-muted">
          <span className="rounded border border-line bg-surface/90 px-2.5 py-1 backdrop-blur-sm">
            {shouldRender3D
              ? "Move pointer to inspect document layers"
              : "Structured layout & keyword verification"}
          </span>
          <span className="hidden sm:inline rounded border border-line bg-surface/90 px-2.5 py-1 font-mono backdrop-blur-sm">
            PDF · DOCX
          </span>
        </div>
      </div>
    </div>
  );
}
