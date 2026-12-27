import { Check, CheckCircle2, FileSearch, Layers, Share2, Sparkles, Target } from "lucide-react";
import { motion } from "motion/react";

const FEATURES = [
  {
    icon: FileSearch,
    title: "ATS Structure & Readability Audit",
    description:
      "Checks single-column flow, heading hierarchy, contact extraction, and consistent date formatting so automated parsers read every section cleanly.",
  },
  {
    icon: Layers,
    title: "Technical & Soft Skill Extraction",
    description:
      "Separates languages, frameworks, tools, and collaboration signals, highlighting where skills are backed by projects versus merely listed.",
  },
  {
    icon: Target,
    title: "Job Description Gap Matching",
    description:
      "Compare your resume directly against any target job posting to see matched competencies, missing keywords, and prioritized edits.",
  },
  {
    icon: Sparkles,
    title: "Concrete Bullet Rewrites",
    description:
      "Identifies weak passive openings and missing metrics, pairing each observation with practical before-and-after phrasing you can copy.",
  },
  {
    icon: Share2,
    title: "Sanitized Shareable Previews",
    description:
      "Generate a temporary preview link (/preview/[id]) showing score summaries and recommendations without exposing private contact details.",
  },
  {
    icon: CheckCircle2,
    title: "Revision History & Progress",
    description:
      "Track multiple resume drafts across roles in your workspace so you can verify whether each revision improved overall and ATS readiness.",
  },
];

export function FeatureSection() {
  return (
    <section id="features" className="border-t border-line bg-surface/65 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7 }} className="max-w-2xl">
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Structured feedback built around how hiring teams screen resumes
          </h2>
          <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
            Instead of vague numeric scores, each report breaks down formatting,
            skills coverage, section quality, and role alignment.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-6">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            const span = ["md:col-span-4", "md:col-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-6"][i];
            return (
              <motion.div key={feature.title} initial={{ opacity: 0, x: i % 2 ? 50 : -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .75, delay: (i % 3) * .1, ease: [0.22, 1, 0.36, 1] }} className={`rl-lift relative overflow-hidden rounded-xl border border-line bg-canvas p-6 ${span} ${i === 5 ? "md:flex md:items-center md:gap-6" : ""}`}>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-accent-soft text-accent"><Icon className="h-4 w-4" /></div>
                <div className={i === 5 ? "mt-4 md:mt-0" : ""}>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-ink md:mt-4" style={i === 5 ? { marginTop: 0 } : undefined}>{feature.title}</h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-secondary">{feature.description}</p>
                </div>
                {i === 0 && (
                  <div className="relative mt-5 space-y-2 overflow-hidden rounded-md border border-line bg-surface p-4" aria-hidden="true">
                    {[92, 70, 84].map((w, n) => <div key={n} className="flex items-center gap-2"><Check className="h-3 w-3 text-accent" /><i className="block h-1.5 rounded-sm bg-subtle" style={{ width: `${w}%` }} /></div>)}
                    <div className="rl-scan" />
                  </div>
                )}
                {i === 1 && <div className="mt-5 flex flex-wrap gap-1.5" aria-hidden="true">{["React", "Node", "SQL", "Teamwork"].map((t, n) => <span key={t} className={`rounded-full border px-2.5 py-1 text-[11px] ${n < 2 ? "border-[var(--accent-border)] bg-accent-soft text-accent" : "border-line text-ink-muted"}`}>{t}</span>)}</div>}
                {i === 2 && <div className="mt-5 space-y-2" aria-hidden="true">{[78, 100].map((w) => <div key={w} className="h-1.5 rounded-full bg-subtle"><i className="block h-full rounded-full bg-accent" style={{ width: `${w}%`, opacity: w === 100 ? .28 : 1 }} /></div>)}</div>}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
