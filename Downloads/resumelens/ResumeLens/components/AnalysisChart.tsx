"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn, getScoreTone } from "@/lib/format";
import { ProgressTrendPoint } from "@/services/analysisService";

interface SectionBarDatum {
  label: string;
  score: number;
}

export function AnalysisChart({
  sections,
  title = "Section Breakdown",
}: {
  sections: SectionBarDatum[];
  title?: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <span className="text-xs text-ink-muted">Scale 0–100</span>
      </div>
      <div className="mt-4 space-y-3.5">
        {sections.map((item) => {
          const clamped = Math.max(0, Math.min(100, item.score));
          const tone = getScoreTone(clamped);
          return (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink">{item.label}</span>
                <span className={cn("font-mono font-semibold tabular-nums", tone.textClass)}>
                  {clamped}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-sm bg-subtle">
                <div
                  className={cn("h-full transition-all duration-300", tone.barClass)}
                  style={{ width: `${clamped}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ScoreRing({
  score,
  label,
  size = 88,
}: {
  score: number;
  label: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const tone = getScoreTone(clamped);

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-subtle)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tone.strokeHex}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <span className="absolute font-mono text-lg font-semibold text-ink tabular-nums">
          {clamped}
        </span>
      </div>
      <span className="text-xs font-medium text-ink-secondary">{label}</span>
    </div>
  );
}

export function SectionRadarChart({
  sections,
  title = "Readiness Profile",
}: {
  sections: SectionBarDatum[];
  title?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <span className="text-xs text-ink-muted">Multi-axis view</span>
      </div>

      <div className="mt-3 h-[230px] w-full">
        {!mounted ? (
          <div className="h-full w-full animate-pulse rounded-md bg-subtle/60" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart
              data={sections}
              cx="50%"
              cy="50%"
              outerRadius="58%"
              margin={{ top: 10, right: 26, bottom: 10, left: 26 }}
            >
              <PolarGrid stroke="var(--chart-grid)" />
              <PolarAngleAxis
                dataKey="label"
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="var(--chart-accent)"
                fill="var(--chart-accent)"
                fillOpacity={0.22}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-default)",
                  borderRadius: "6px",
                  fontSize: "12px",
                  color: "var(--text-primary)",
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function ScoreTrendChart({
  data,
  title = "Improvement Progress",
}: {
  data: ProgressTrendPoint[];
  title?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          <p className="text-xs text-ink-muted">
            Overall &amp; ATS score trajectory across scanned drafts
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Overall
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--chart-emerald)" }}
            />
            ATS
          </span>
        </div>
      </div>

      <div className="mt-4 h-[210px] w-full">
        {!mounted ? (
          <div className="h-full w-full animate-pulse rounded-md bg-subtle/60" />
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-ink-muted">
            Upload at least one resume draft to visualize score progress.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="overallGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-accent)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--chart-accent)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="atsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-emerald)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--chart-emerald)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-default)",
                  borderRadius: "6px",
                  fontSize: "12px",
                  color: "var(--text-primary)",
                }}
              />
              <Area
                type="monotone"
                dataKey="overall"
                name="Overall Score"
                stroke="var(--chart-accent)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#overallGrad)"
              />
              <Area
                type="monotone"
                dataKey="ats"
                name="ATS Score"
                stroke="var(--chart-emerald)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#atsGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
