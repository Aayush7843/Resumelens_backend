"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { ArrowRight, Fingerprint, Layers3, Sparkles, Target } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { FeatureSection } from "@/components/FeatureSection";
import { BrandMark } from "@/components/BrandMark";
import { HeroLens } from "@/components/HeroLens";
import { HowItWorks } from "@/components/HowItWorks";
import { AtsGuide } from "@/components/AtsGuide";
import { AnalysisPreview } from "@/components/AnalysisPreview";
import { PublicQuickScan } from "@/components/PublicQuickScan";

const reveal: Variants = {
  hidden: { opacity: 0, y: 34, filter: "blur(7px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: .72, ease: [0.22, 1, 0.36, 1] } }
};


export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip text-ink">
      <Navbar />
      <main>
        <HeroLens />

        <section id="public-scan" className="scroll-mt-20 border-y border-line bg-surface/65 py-16 sm:py-24">
          <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .15 }} className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div><h2 className="font-display mt-3 max-w-xl text-3xl font-semibold tracking-[-.01em] text-ink sm:text-4xl">A clearer picture of your resume starts here.</h2></div>
              <p className="max-w-sm text-sm leading-6 text-ink-secondary">Upload a document and get a first look at its structure, strengths and opportunities to improve.</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas p-3 shadow-card sm:p-6"><PublicQuickScan /></div>
          </motion.div>
        </section>

        <HowItWorks />

        <FeatureSection />
        <AnalysisPreview />
        <AtsGuide />

        <section id="privacy" className="overflow-hidden border-y border-line bg-surface/65 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <h2 className="font-display mt-3 text-4xl font-semibold leading-[1.04] tracking-[-.01em] sm:text-5xl">Know what to fix. Know why it matters.</h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-ink-secondary">ResumeLens brings structure, role relevance and practical writing improvements into one focused workspace.</p>
              <Link href="/scan" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:gap-3">Run a free scan <ArrowRight className="h-4 w-4" /></Link>
            </motion.div>
            <div className="relative grid gap-3 sm:grid-cols-2">
              {[
                { icon: Layers3, title: "Structure & readability", copy: "Check document hierarchy and parser-friendly formatting." },
                { icon: Target, title: "Role relevance", copy: "Compare your skills and keywords with a target role." },
                { icon: Sparkles, title: "Actionable rewrites", copy: "See how to make bullet points more specific and impactful." },
                { icon: Fingerprint, title: "Privacy by design", copy: "Keep personal details out of public report previews." },
              ].map((item, i) => { const Icon = item.icon; return <motion.div key={item.title} initial={{ opacity: 0, x: i % 2 ? 24 : -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .1, duration: .65 }} className="rounded-xl border border-line bg-canvas p-5 transition duration-300 hover:-translate-y-1 hover:shadow-card">
                <Icon className="h-5 w-5 text-accent" /><h3 className="mt-5 text-sm font-semibold text-ink">{item.title}</h3><p className="mt-2 text-xs leading-6 text-ink-secondary">{item.copy}</p>
              </motion.div>; })}
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-24">
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7 }} className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-[1.7rem] bg-[#23332b] px-7 py-12 text-[#f4f1e9] sm:px-12 sm:py-16">
              <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-[46%] items-center overflow-hidden md:flex [mask-image:linear-gradient(to_right,transparent,black_25%)]"><div className="marquee-track flex w-max gap-5 pr-5"><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i><i className="block h-52 w-40 shrink-0 rounded bg-[var(--rl-paper)] p-3 shadow-elevated"><b className="block h-2 w-2/3 rounded-sm bg-[#23332b]" /><b className="mt-3 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-5/6 rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-2 block h-1.5 w-full rounded-sm bg-[var(--rl-paper-edge)]" /><b className="mt-5 block h-1.5 w-1/2 rounded-sm bg-[var(--accent-primary)] opacity-70" /></i></div></div>
              <div className="relative z-10 max-w-2xl"><h2 className="font-display mt-4 text-4xl font-semibold leading-[1.04] tracking-[-.01em] sm:text-5xl">Your experience deserves to be read clearly.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-white/65">Start with a free resume check and get a more confident view of what your document communicates.</p><a href="#public-scan" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f4f1e9] px-6 py-3 text-sm font-semibold text-[#202822] transition hover:-translate-y-1">Check my resume <ArrowRight className="h-4 w-4" /></a></div>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface/80 py-9">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div><BrandMark href="/" /><p className="mt-2 text-xs text-ink-muted">ResumeLens · Resume intelligence workspace</p></div>
          <div className="flex flex-wrap gap-5 text-xs text-ink-secondary"><Link href="/scan" className="hover:text-ink">Public scan</Link><Link href="/dashboard" className="hover:text-ink">Workspace</Link><Link href="/job-match" className="hover:text-ink">Job match</Link><Link href="/login" className="hover:text-ink">Sign in</Link></div>
        </div>
      </footer>
    </div>
  );
}
