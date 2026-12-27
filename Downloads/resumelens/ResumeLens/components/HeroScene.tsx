"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const PANELS = [
  { label: "ATS readiness", value: "84", note: "Parser-friendly structure", pct: 84 },
  { label: "Skills matched", value: "7 / 9", note: "React, TypeScript, REST APIs", pct: 78 },
  { label: "Job description match", value: "78%", note: "2 keywords to add", pct: 78 },
];

const SKILL_ROWS = [88, 72, 94];

export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yBack = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [24, -24]);
  const yFront = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-14, 30]);

  return (
    <div ref={ref} className="rl-scene" role="img" aria-label="A laptop showing the ResumeLens dashboard, a resume sliding out of it, and analysis panels confirming an ATS score of 84.">
      <motion.div className="rl-layer" style={{ y: yBack }}>
        <div className="rl-laptop">
          <div className="rl-lid">
            <div className="rl-screen">
              <div className="flex flex-col gap-[7%] border-r border-[var(--rl-paper-edge)] p-[12%]">
                <i className="block h-[.7em] w-3/4 rounded bg-[var(--accent-primary)] opacity-80" />
                {[0, 1, 2, 3].map((n) => <i key={n} className="block h-[.5em] rounded bg-[var(--rl-paper-edge)]" />)}
              </div>
              <div className="flex flex-col gap-[6%] p-[5%]">
                <div className="flex items-center gap-[5%]">
                  <span className="grid aspect-square w-[26%] place-items-center rounded-full font-semibold" style={{ background: "conic-gradient(var(--accent-primary) 84%, var(--rl-paper-edge) 0)" }}>
                    <span className="grid aspect-square w-[74%] place-items-center rounded-full bg-[var(--rl-paper)] text-[1.9em]">84</span>
                  </span>
                  <div className="flex-1 space-y-[.5em]"><i className="block h-[.6em] w-2/3 rounded bg-[var(--rl-paper-ink)] opacity-70" /><i className="block h-[.45em] w-full rounded bg-[var(--rl-paper-edge)]" /></div>
                </div>
                {SKILL_ROWS.map((w, n) => (
                  <div key={n} className="rl-bar !bg-[var(--rl-paper-edge)]"><i style={{ width: `${w}%` }} /></div>
                ))}
              </div>
            </div>
          </div>
          <div className="rl-base" />
        </div>
      </motion.div>

      <motion.div className="rl-layer" style={{ y: yFront }}>
        <div className="rl-resume">
          <div className="rl-paper" aria-hidden="true">
            <i className="block h-[2.2cqw] w-3/5 rounded-sm bg-[var(--rl-paper-ink)]" />
            <i className="mt-[3%] block h-[1cqw] w-2/5 rounded-sm bg-[var(--accent-primary)] opacity-70" />
            {[100, 92, 96, 70, 100, 88, 60].map((w, n) => (
              <i key={n} className="mt-[4%] block h-[.9cqw] rounded-sm bg-[var(--rl-paper-edge)]" style={{ width: `${w}%`, marginTop: n === 4 ? "9%" : undefined }} />
            ))}
          </div>
        </div>

        <div className="rl-panels">
          {PANELS.map((p, n) => (
            <div key={p.label} className="rl-panel" style={{ ["--n" as string]: n }}>
              <div className="flex items-baseline justify-between"><span className="font-semibold">{p.label}</span><span className="font-semibold tabular-nums text-accent">{p.value}</span></div>
              <div className="rl-bar my-[.7em]"><i style={{ width: `${p.pct}%` }} /></div>
              <p className="text-ink-muted">{p.note}</p>
            </div>
          ))}
        </div>

        <div className="rl-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </div>
      </motion.div>
    </div>
  );
}
