"use client";

import { motion } from "motion/react";
import { FileText, ScanSearch, WandSparkles } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const STEPS = [
  { title: "Drop in your resume", copy: "Start with a PDF or DOCX. We check structure and readability first.", icon: FileText },
  { title: "See what the parser sees", copy: "Review ATS structure, skills coverage, missing keywords and role fit.", icon: ScanSearch },
  { title: "Make every line count", copy: "Turn vague bullets into specific statements you can copy straight in.", icon: WandSparkles },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }} className="font-display max-w-xl text-4xl font-medium leading-[1.05] tracking-[-.01em] sm:text-5xl">From document to direction in three steps.</motion.h2>
        <div className="relative mt-14 grid gap-6 lg:grid-cols-3">
          <motion.div aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay: 0.3, ease: EASE }} className="absolute left-[8%] right-[8%] top-7 hidden h-px origin-left bg-[var(--accent-border)] lg:block" />
          {STEPS.map(({ title, copy, icon: Icon }, i) => (
            <motion.article key={title} initial={{ opacity: 0, x: 90 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.85, delay: 0.2 + i * 0.18, ease: EASE }} className="rl-lift relative rounded-xl border border-line bg-surface p-7">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent-border)] bg-accent-soft text-accent"><Icon className="h-5 w-5" /></span>
              <p className="mt-6 text-xs font-semibold text-ink-muted">Step {i + 1}</p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{copy}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
