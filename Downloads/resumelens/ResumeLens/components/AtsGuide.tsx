export function AtsGuide() {
  return (
    <section id="ats-guide" className="ag">
      <div className="ag-wrap">
        <div className="ag-aside">
          <h2 className="font-display ag-title">How an ATS reads your resume</h2>
          <p className="ag-lede">Most systems convert your file to plain text, then sort it into fields such as contact, experience, education and skills. Small formatting choices decide how well that sorting goes.</p>
          <div className="ag-example">
            <div className="ag-ex ag-ex-before"><span>Before</span>Responsible for maintaining the company website.</div>
            <div className="ag-ex ag-ex-after"><span>After</span>Rebuilt the company website in Next.js, cutting load time by 35%.</div>
          </div>
          <a className="lh-btn lh-btn-primary ag-cta" href="#public-scan">Check your resume</a>
        </div>
        <ol className="ag-rules">
            <li className="ag-rule"><span className="ag-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><div><h3>Use standard section headings</h3><p>Experience, Education and Skills are recognised on sight. Creative titles such as “My journey” can leave a whole section unfiled.</p></div></li>
            <li className="ag-rule"><span className="ag-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><div><h3>Keep to one column of real text</h3><p>Tables, text boxes and side-by-side columns can scramble the order a parser reads in. Plain flowing text survives.</p></div></li>
            <li className="ag-rule"><span className="ag-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><div><h3>Put contact details in the body</h3><p>Some parsers skip page headers and footers, so a phone number tucked into the header may never be read.</p></div></li>
            <li className="ag-rule"><span className="ag-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><div><h3>Echo the job’s own wording</h3><p>If the posting says REST APIs, write REST APIs wherever it is true for you, not only “web services”.</p></div></li>
            <li className="ag-rule"><span className="ag-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><div><h3>Send a text-based PDF or DOCX</h3><p>A scanned page is just an image with no text to read. Export from your editor and write dates like Mar 2024 – Present.</p></div></li>
            <li className="ag-rule"><span className="ag-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><div><h3>Open each bullet with an action and a result</h3><p>Specific outcomes give a recruiter something to check, and give the parser clear skill and metric signals.</p></div></li>
        </ol>
      </div>
    </section>
  );
}
