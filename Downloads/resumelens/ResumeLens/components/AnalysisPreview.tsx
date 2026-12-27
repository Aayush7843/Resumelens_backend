"use client";

import { motion } from "motion/react";
import { AlertTriangle, Check } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SKILLS = [["React", 92], ["TypeScript", 84], ["REST APIs", 76], ["Testing", 48]] as const;
const MATCHED = ["Next.js", "Tailwind", "Git", "Agile"];
const MISSING = ["CI/CD", "GraphQL"];

const slide = (i: number) => ({
  initial: { opacity: 0, x: 70 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.8, delay: 0.15 + i * 0.14, ease: EASE },
});

export function AnalysisPreview() {
  return (
    <section id="preview" className="relative overflow-hidden border-y border-line py-20 sm:py-28" style={{ background: "linear-gradient(180deg, var(--bg-canvas), color-mix(in srgb, var(--rl-sky) 55%, var(--bg-canvas)))" }}>
      <div aria-hidden="true" className="rl-grain pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }} className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-.01em] sm:text-5xl">One report. Your resume, the parser&apos;s view, and the job you want.</h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-ink-secondary">Every scan opens as a single workspace: the document on the left, the evidence on the right.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40, rotateX: 8 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: EASE }} style={{ transformPerspective: 1600 }} className="mt-12 overflow-hidden rounded-xl border border-line bg-surface" >
          <div className="rl-window-shadow">
            <div className="flex items-center gap-2 border-b border-line bg-subtle px-4 py-2.5">
              {[0, 1, 2].map((n) => <i key={n} className="h-2.5 w-2.5 rounded-full bg-line-strong" />)}
              <span className="ml-3 text-xs text-ink-muted">Frontend_Developer_Resume.pdf — Frontend Developer role</span>
            </div>
            <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1fr_1.05fr]">
              <div className="rounded-md border border-[var(--rl-paper-edge)] bg-[var(--rl-paper)] p-6 text-[var(--rl-paper-ink)] shadow-card sm:p-8">
                <p className="text-lg font-semibold tracking-tight">Aarav Mehta</p>
                <p className="text-xs opacity-60">Frontend Developer · Indore, India</p>
                <p className="mt-5 text-[11px] font-semibold opacity-70">Experience</p>
                <p className="mt-2 text-xs leading-6">Built a dashboard in <mark className="rl-mark">React</mark> and <mark className="rl-mark">TypeScript</mark> used by 400 students.</p>
                <p className="mt-2 text-xs leading-6"><mark className="rl-mark rl-mark-warn">Responsible for</mark> maintaining the company website.</p>
                <p className="mt-2 text-xs leading-6">Shipped <mark className="rl-mark">Next.js</mark> pages with <mark className="rl-mark">Tailwind</mark>, cutting load time by 35%.</p>
                <div className="mt-5 space-y-2">{[100, 88, 94, 60].map((w, n) => <i key={n} className="block h-1.5 rounded-sm bg-[var(--rl-paper-edge)]" style={{ width: `${w}%` }} />)}</div>
                <div className="rl-scan" aria-hidden="true" />
              </div>

              <div className="grid gap-4">
                <motion.div {...slide(0)} className="flex items-center gap-5 rounded-lg border border-line bg-canvas p-5">
                  <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0" aria-hidden="true">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-default)" strokeWidth="9" />
                    <motion.circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent-primary)" strokeWidth="9" strokeLinecap="round" transform="rotate(-90 50 50)" initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.84 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.4, ease: EASE }} />
                    <text x="50" y="58" textAnchor="middle" className="fill-[var(--text-primary)] text-[26px] font-semibold">84</text>
                  </svg>
                  <div><p className="text-sm font-semibold">ATS readiness</p><p className="mt-1 text-xs leading-5 text-ink-secondary">Single-column layout, clear headings and readable dates. Add one more quantified result to reach 90.</p></div>
                </motion.div>

                <motion.div {...slide(1)} className="rounded-lg border border-line bg-canvas p-5">
                  <p className="text-sm font-semibold">Skill coverage</p>
                  <div className="mt-3 space-y-3">
                    {SKILLS.map(([name, pct], n) => (
                      <div key={name} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-3 text-xs">
                        <span className="text-ink-secondary">{name}</span>
                        <span className="h-1.5 overflow-hidden rounded-full bg-subtle"><motion.i className="block h-full origin-left rounded-full bg-accent" initial={{ scaleX: 0 }} whileInView={{ scaleX: pct / 100 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.5 + n * 0.1, ease: EASE }} /></span>
                        <span className="tabular-nums text-ink-muted">{pct}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div {...slide(2)} className="rounded-lg border border-line bg-canvas p-5">
                  <div className="flex items-center justify-between"><p className="text-sm font-semibold">Job description match</p><span className="text-sm font-semibold tabular-nums text-accent">78%</span></div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {MATCHED.map((k) => <span key={k} className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-accent-soft px-2.5 py-1 text-[11px] text-accent"><Check className="h-3 w-3" />{k}</span>)}
                    {MISSING.map((k) => <span key={k} className="inline-flex items-center gap-1 rounded-full border border-line-strong px-2.5 py-1 text-[11px] text-ink-secondary"><AlertTriangle className="h-3 w-3 text-[var(--chart-amber)]" />{k}</span>)}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
