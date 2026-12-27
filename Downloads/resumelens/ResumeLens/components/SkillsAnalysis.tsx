import { MissingKeywordItem, SkillItem } from "@/types/resume";
import { PriorityBadge } from "./StatusBadge";
import { cn } from "@/lib/format";

interface SkillsAnalysisProps {
  technicalSkills: SkillItem[];
  softSkills: SkillItem[];
  missingSkills: string[];
  missingKeywords: MissingKeywordItem[];
}

export function SkillsAnalysis({
  technicalSkills,
  softSkills,
  missingSkills,
  missingKeywords,
}: SkillsAnalysisProps) {
  const signalStyle: Record<SkillItem["proficiencySignal"], string> = {
    strong:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
    moderate:
      "border-line bg-subtle text-ink",
    mentioned:
      "border-line bg-surface text-ink-secondary",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <h3 className="text-sm font-semibold text-ink">Technical Skills Detected</h3>
              <p className="text-xs text-ink-muted">
                Grouped by frequency and context strength
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-ink-secondary tabular-nums">
              {technicalSkills.length} found
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="pb-2 font-medium">Skill</th>
                  <th className="pb-2 font-medium">Category</th>
                  <th className="pb-2 font-medium">Signal</th>
                  <th className="pb-2 text-right font-medium">Mentions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {technicalSkills.map((skill) => (
                  <tr key={skill.name}>
                    <td className="py-2.5 font-medium text-ink">{skill.name}</td>
                    <td className="py-2.5 capitalize text-ink-secondary">{skill.category}</td>
                    <td className="py-2.5">
                      <span
                        className={cn(
                          "inline-flex rounded border px-1.5 py-0.5 text-[11px] font-medium capitalize",
                          signalStyle[skill.proficiencySignal]
                        )}
                      >
                        {skill.proficiencySignal}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-ink-secondary tabular-nums">
                      {skill.occurrences}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">Soft Skills & Collaboration</h3>
                <p className="text-xs text-ink-muted">
                  Communication, workflow, and ownership signals
                </p>
              </div>
              <span className="font-mono text-xs font-medium text-ink-secondary tabular-nums">
                {softSkills.length} found
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {softSkills.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-subtle px-2.5 py-1 text-xs font-medium text-ink"
                >
                  {skill.name}
                  <span className="font-mono text-[11px] text-ink-muted">
                    ({skill.occurrences})
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-line pt-4">
            <h3 className="text-sm font-semibold text-ink">Missing Role Skills</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Common competencies expected for this target role that did not appear
            </p>
            <ul className="mt-3 space-y-2">
              {missingSkills.map((item) => (
                <li
                  key={item}
                  className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300"
                >
                  <span>{item}</span>
                  <span className="text-[11px] uppercase tracking-wide">Missing</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-line bg-surface p-5">
        <div className="border-b border-line pb-3">
          <h3 className="text-sm font-semibold text-ink">Missing Keywords & ATS Terms</h3>
          <p className="text-xs text-ink-muted">
            Keywords commonly used by recruiter filters and Applicant Tracking Systems
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-ink-muted">
                <th className="pb-2 font-medium">Keyword</th>
                <th className="pb-2 font-medium">Area</th>
                <th className="pb-2 font-medium">Priority</th>
                <th className="pb-2 font-medium">Why it matters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {missingKeywords.map((kw) => (
                <tr key={kw.keyword}>
                  <td className="py-3 font-mono font-medium text-ink">{kw.keyword}</td>
                  <td className="py-3 text-ink-secondary">{kw.category}</td>
                  <td className="py-3">
                    <PriorityBadge priority={kw.importance} />
                  </td>
                  <td className="py-3 text-ink-secondary leading-relaxed">{kw.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
