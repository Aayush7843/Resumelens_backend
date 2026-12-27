import type { ReactNode } from "react";

type Row = { kind: "head" | "sub" | "lab" | "txt"; human: string; machine: ReactNode };

const ROWS: Row[] = [
  { kind: "head", human: "Aarav Mehta", machine: <>name: <b>{'"Aarav Mehta"'}</b></> },
  { kind: "sub", human: "Frontend developer · Indore, India", machine: <>title: <b>{'"Frontend developer"'}</b></> },
  { kind: "lab", human: "Experience", machine: <>section <i>EXPERIENCE ✓</i></> },
  { kind: "txt", human: "Built a student dashboard in React and TypeScript.", machine: <>skills += <b>[React, TypeScript]</b></> },
  { kind: "txt", human: "Cut page load time by 35% on a Next.js site.", machine: <>metric <i>−35% load ✓</i></> },
  { kind: "txt", human: "Responsible for maintaining the company website.", machine: <>verb <i className="warn">weak opener</i></> },
  { kind: "lab", human: "Education", machine: <>section <i>EDUCATION ✓</i></> },
  { kind: "txt", human: "B.Tech, Computer Science · 2026", machine: <>degree: <b>B.Tech CS 2026</b></> },
  { kind: "lab", human: "Skills", machine: <>section <i>SKILLS ✓</i></> },
  { kind: "txt", human: "React, TypeScript, Node, SQL, Git", machine: <>found <b>5</b> · missing <i className="warn">2</i></> },
];

const KIND_CLASS: Record<Row["kind"], string> = { head: "lh-head", sub: "lh-sub-r", lab: "lh-lab", txt: "" };

export function HeroLens() {
  return (
    <section className="lh">
      <div className="lh-slab" aria-hidden="true" />
      <div className="lh-wrap">
        <div>
          <h1 className="font-display lh-title">Read your resume the way the software does.</h1>
          <p className="lh-sub">
            ResumeLens shows the text an applicant tracking system actually pulls from your file, then scores it against the job you want.
          </p>
          <div className="lh-cta">
            <a className="lh-btn lh-btn-primary" href="#public-scan">Scan a resume</a>
            <a className="lh-btn lh-btn-ghost" href="#preview">See a sample report</a>
          </div>
          <ul className="lh-facts">
            <li>PDF or DOCX</li>
            <li>No account needed</li>
            <li>Shared previews hide contact details</li>
          </ul>
        </div>

        <div className="lh-side">
          <div className="lh-stage" role="img" aria-label="A resume with a magnifying lens sliding across it, revealing the text an ATS parser extracts from each line.">
            <div className="lh-paper lh-human">
              {ROWS.map((r) => <div key={r.human} className={`lh-row ${KIND_CLASS[r.kind]}`}>{r.human}</div>)}
            </div>
            <div className="lh-paper lh-machine" aria-hidden="true">
              {ROWS.map((r) => <div key={r.human} className="lh-row">{r.machine}</div>)}
            </div>
            <div className="lh-ring" aria-hidden="true" />
            <div className="lh-chip" aria-hidden="true"><strong>84</strong> ATS readiness</div>
          </div>
        </div>
      </div>
    </section>
  );
}
