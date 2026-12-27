import {
  AnalysisHistoryItem,
  JobMatchResult,
  ResumeAnalysisReport,
} from "@/types/resume";
import { UserProfile, UserSettings } from "@/types/user";

export const DEMO_USER: UserProfile = {
  id: "demo-user-01",
  fullName: "Aarav Sharma",
  email: "aarav.sharma@example.edu",
  targetRole: "Frontend / Full-Stack Developer",
  experienceLevel: "student",
  institutionOrCompany: "B.Tech Computer Science (Final Year)",
  location: "Bengaluru, India",
  createdAt: "2026-09-12T09:00:00.000Z",
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  theme: "light",
  compactTables: false,
  autoRunAtsChecks: true,
  emailNotifications: false,
};

export const DEMO_REPORTS: ResumeAnalysisReport[] = [
  {
    id: "demo-rep-frontend-01",
    fileName: "Aarav_Sharma_Frontend_Resume.pdf",
    fileSizeBytes: 248320,
    fileType: "pdf",
    analyzedAt: "2026-12-06T14:35:00.000Z",
    targetRole: "Frontend Software Engineer",
    isDemoData: true,
    overallScore: 78,
    atsScore: 84,
    sectionScores: {
      formatting: 86,
      skills: 80,
      experience: 72,
      education: 88,
      projects: 76,
    },
    technicalSkills: [
      { name: "React.js", category: "framework", proficiencySignal: "strong", occurrences: 6 },
      { name: "TypeScript", category: "language", proficiencySignal: "strong", occurrences: 5 },
      { name: "Next.js", category: "framework", proficiencySignal: "moderate", occurrences: 3 },
      { name: "JavaScript (ES6+)", category: "language", proficiencySignal: "strong", occurrences: 7 },
      { name: "Tailwind CSS", category: "framework", proficiencySignal: "strong", occurrences: 4 },
      { name: "HTML5 & CSS3", category: "language", proficiencySignal: "strong", occurrences: 4 },
      { name: "Git & GitHub", category: "tool", proficiencySignal: "moderate", occurrences: 3 },
      { name: "REST APIs", category: "tool", proficiencySignal: "moderate", occurrences: 3 },
      { name: "Node.js", category: "framework", proficiencySignal: "mentioned", occurrences: 2 },
      { name: "PostgreSQL", category: "database", proficiencySignal: "mentioned", occurrences: 1 },
    ],
    softSkills: [
      { name: "Cross-functional Collaboration", category: "soft", proficiencySignal: "moderate", occurrences: 2 },
      { name: "Technical Documentation", category: "soft", proficiencySignal: "mentioned", occurrences: 1 },
      { name: "Code Review", category: "soft", proficiencySignal: "mentioned", occurrences: 1 },
      { name: "Problem Solving", category: "soft", proficiencySignal: "moderate", occurrences: 2 },
    ],
    missingSkills: [
      "Unit & Integration Testing (Jest / React Testing Library)",
      "Web Accessibility (WCAG / ARIA)",
      "CI/CD Workflows (GitHub Actions)",
      "State Management (Redux Toolkit / Zustand)",
    ],
    missingKeywords: [
      {
        keyword: "Core Web Vitals",
        category: "Performance",
        importance: "high",
        reason: "Commonly screened by frontend ATS filters for production UI roles.",
      },
      {
        keyword: "Jest / Vitest",
        category: "Testing",
        importance: "high",
        reason: "Employers expect automated component or unit testing experience.",
      },
      {
        keyword: "WCAG 2.1 / ARIA",
        category: "Accessibility",
        importance: "medium",
        reason: "Signals adherence to accessible UI standards.",
      },
      {
        keyword: "Responsive Design",
        category: "UI Engineering",
        importance: "medium",
        reason: "Explicit phrasing helps keyword matching even when implied by Tailwind.",
      },
      {
        keyword: "CI/CD",
        category: "DevOps",
        importance: "low",
        reason: "Shows familiarity with automated build and deployment pipelines.",
      },
    ],
    strengths: [
      "Single-column layout with clear section headings parses reliably in standard ATS engines.",
      "Strong core frontend stack visibility (React, TypeScript, Next.js, Tailwind CSS).",
      "Education section includes degree, expected graduation year, and relevant coursework cleanly.",
      "GitHub and live deployment links are placed cleanly in the header without decorative icons.",
    ],
    weaknesses: [
      "Several project bullet points describe features built rather than measurable engineering impact.",
      "Testing tools and automated quality checks are absent from both skills and project descriptions.",
      "Repeated use of passive openings like 'Worked on' and 'Helped build' reduces clarity.",
      "Summary section is slightly generic and does not state target role or core domain strengths.",
    ],
    recommendations: [
      {
        id: "rec-1",
        title: "Quantify performance and reliability gains in internship bullets",
        priority: "high",
        section: "Experience",
        description:
          "Add concrete numbers such as bundle size reduction, API latency improvements, or component reuse across pages.",
      },
      {
        id: "rec-2",
        title: "Add unit and UI testing coverage to at least one project",
        priority: "high",
        section: "Projects",
        description:
          "Mention Jest, Vitest, or Playwright tests if you wrote them, or add basic test coverage to your flagship project.",
      },
      {
        id: "rec-3",
        title: "Replace passive verbs with specific engineering action verbs",
        priority: "medium",
        section: "Experience & Projects",
        description:
          "Swap phrases like 'Worked on UI' with 'Architected', 'Implemented', 'Refactored', or 'Optimized'.",
      },
      {
        id: "rec-4",
        title: "Group Technical Skills into clear sub-categories",
        priority: "low",
        section: "Skills",
        description:
          "Organize into Languages, Frameworks, Tools, and Databases so recruiters can scan within 5 seconds.",
      },
    ],
    atsChecks: [
      {
        id: "ats-1",
        rule: "Single-column reading order",
        status: "pass",
        detail: "No multi-column tables or floating text boxes detected.",
      },
      {
        id: "ats-2",
        rule: "Standard section headings",
        status: "pass",
        detail: "Uses recognizable headings: Education, Experience, Projects, Skills.",
      },
      {
        id: "ats-3",
        rule: "Extractable plain text & contact info",
        status: "pass",
        detail: "Email, phone, and LinkedIn URL are selectable text rather than embedded images.",
      },
      {
        id: "ats-4",
        rule: "Consistent date formatting",
        status: "warning",
        detail: "Mixes 'May 2026 - Jul 2026' and '08/2025 - Present'. Standardize to Month YYYY.",
      },
      {
        id: "ats-5",
        rule: "Target role keyword density",
        status: "warning",
        detail: "Testing and accessibility keywords appear 0 times in current draft.",
      },
      {
        id: "ats-6",
        rule: "File size and page count",
        status: "pass",
        detail: "242 KB, 1 page — ideal for student and early-career engineering roles.",
      },
    ],
    formattingAnalysis: {
      sectionName: "Formatting & Layout",
      score: 86,
      status: "pass",
      summary: "Clean single-page structure with balanced whitespace and consistent font hierarchy.",
      observations: [
        "Margins and line spacing allow comfortable scanning on both desktop PDF viewers and print.",
        "Header avoids profile photos, progress bars, and rating stars that confuse ATS parsers.",
      ],
      recommendations: [
        "Standardize date formats across Experience and Education to 'MMM YYYY'.",
        "Keep bullet length between 1 and 2 lines; split the 3-line bullet under your second project.",
      ],
    },
    experienceAnalysis: {
      sectionName: "Work & Internship Experience",
      score: 72,
      status: "warning",
      summary: "Relevant frontend internship is included, but impact metrics and technical depth can be sharper.",
      observations: [
        "Includes 1 summer frontend internship (8 weeks) with React and REST API integration.",
        "Only 1 of 4 bullets includes a measurable outcome.",
      ],
      recommendations: [
        "Specify how many screens/components you shipped and any load-time or error-rate improvement.",
        "Mention collaboration workflow (e.g., Agile sprints, Figma handoff, PR reviews).",
      ],
    },
    educationAnalysis: {
      sectionName: "Education",
      score: 88,
      status: "pass",
      summary: "Well-structured academic credentials with clear CGPA and relevant CS coursework.",
      observations: [
        "Degree title, institution, expected graduation date, and CGPA (8.4/10) are clearly listed.",
        "Relevant coursework aligns well with software engineering screening.",
      ],
      recommendations: [
        "Keep high school scores compact or omit them once internship and project depth grows.",
      ],
    },
    projectAnalysis: {
      sectionName: "Projects",
      score: 76,
      status: "warning",
      summary: "Good full-stack and UI project choices, but technical trade-offs and outcomes need clearer framing.",
      observations: [
        "Lists 3 projects with tech stack tags and GitHub repository links.",
        "Project 2 duplicates phrasing from Project 1 ('Built responsive UI using React and Tailwind').",
      ],
      recommendations: [
        "Highlight architecture decisions (e.g., authentication flow, caching, validation, error handling).",
        "Include user count, benchmark scores (Lighthouse), or test coverage where genuine.",
      ],
    },
    bulletImprovements: [
      {
        id: "bul-1",
        section: "Experience — Frontend Intern",
        issue: "Vague description without measurable outcome or technical specifics.",
        before: "Worked on the dashboard UI using React and helped fix bugs in the user profile page.",
        after:
          "Built 6 modular dashboard views in React and TypeScript, reducing duplicate form logic and resolving 14 UI state bugs prior to release.",
        suggestedVerbs: ["Built", "Engineered", "Refactored", "Resolved"],
        category: "impact",
      },
      {
        id: "bul-2",
        section: "Projects — Task Management App",
        issue: "Passive phrasing; omits API integration and validation details.",
        before: "Made a task tracker app with React, Node.js and MongoDB where users can add and delete tasks.",
        after:
          "Implemented a full-stack task tracker with React, Node.js, and MongoDB featuring JWT authentication, schema validation, and optimistic UI updates.",
        suggestedVerbs: ["Implemented", "Architected", "Integrated"],
        category: "keywords",
      },
      {
        id: "bul-3",
        section: "Experience — Frontend Intern",
        issue: "Weak opening verb ('Helped') obscures individual ownership.",
        before: "Helped improve page speed by optimizing images and cleaning up unused CSS.",
        after:
          "Optimized asset loading via Next.js Image compression and dead-CSS pruning, cutting initial page payload by 28%.",
        suggestedVerbs: ["Optimized", "Streamlined", "Reduced"],
        category: "verbs",
      },
      {
        id: "bul-4",
        section: "Projects — Campus Placement Portal",
        issue: "Overly long sentence lacking clarity on accessibility and responsiveness.",
        before:
          "Designed and developed all the frontend screens for students and admins so that they could use it on phones and laptops easily.",
        after:
          "Designed responsive student and admin workflows in Tailwind CSS with keyboard-accessible forms and role-based route guards.",
        suggestedVerbs: ["Designed", "Standardized", "Delivered"],
        category: "clarity",
      },
    ],
    actionVerbsToAdd: [
      "Architected",
      "Implemented",
      "Optimized",
      "Refactored",
      "Integrated",
      "Automated",
      "Standardized",
      "Validated",
    ],
    contactFields: [
      { field: "Email", present: true, detail: "Professional email found in header." },
      { field: "Phone", present: true, detail: "Formatted phone number detected." },
      { field: "LinkedIn", present: true, detail: "Clickable LinkedIn profile URL included." },
      { field: "GitHub", present: true, detail: "GitHub profile link included." },
      { field: "Portfolio", present: false, detail: "Consider adding a personal portfolio or live demo URL." },
      { field: "Location", present: true, detail: "City and country listed cleanly without street address." },
    ],
    contactAnalysis: {
      sectionName: "Contact Information",
      score: 92,
      status: "pass",
      summary: "Essential contact channels and GitHub/LinkedIn links are extractable as plain text.",
      observations: [
        "Email, phone, city, LinkedIn, and GitHub links sit cleanly in the top block.",
        "Avoids embedding contact icons inside raster images, preserving ATS parsing.",
      ],
      recommendations: [
        "Add a clean personal portfolio link showcasing live project deployments.",
      ],
    },
    summaryAnalysis: {
      sectionName: "Professional Summary",
      score: 70,
      status: "warning",
      summary: "Opening summary is slightly broad; sharpen target role focus and core metrics.",
      observations: [
        "Mentions React and frontend coursework, but opens with generic phrasing ('Passionate developer').",
        "Does not explicitly mention testing practices or target role title.",
      ],
      recommendations: [
        "Lead with role alignment: 'Final-year CS student specializing in React, TypeScript, and accessible web apps.'",
        "Reference 1 concrete outcome from your internship or flagship project in 2 concise lines.",
      ],
    },
    weakVerbs: [
      {
        weakPhrase: "Worked on",
        betterVerbs: ["Engineered", "Built", "Implemented"],
        section: "Experience",
        contextNote: "Replaces passive team involvement with direct component ownership.",
      },
      {
        weakPhrase: "Helped improve",
        betterVerbs: ["Optimized", "Accelerated", "Reduced"],
        section: "Experience",
        contextNote: "Clarifies your personal contribution to performance gains.",
      },
      {
        weakPhrase: "Made a",
        betterVerbs: ["Architected", "Developed", "Delivered"],
        section: "Projects",
        contextNote: "Elevates academic project descriptions to engineering standards.",
      },
    ],
    missingAchievements: [
      {
        section: "Experience — Frontend Intern",
        currentObservation: "Describes building dashboard views and fixing bugs without scope numbers.",
        suggestedMetric: "Add number of views shipped, bug count resolved, or load-time reduction %.",
      },
      {
        section: "Projects — Campus Placement Portal",
        currentObservation: "States responsive design support without Lighthouse, accessibility, or usage stats.",
        suggestedMetric: "Include Lighthouse score (e.g., 95+ Performance/Accessibility) or active test users.",
      },
    ],
  },
  {
    id: "demo-rep-backend-02",
    fileName: "Aarav_Sharma_Backend_Draft.docx",
    fileSizeBytes: 184960,
    fileType: "docx",
    analyzedAt: "2026-11-28T10:15:00.000Z",
    targetRole: "Backend Developer (Node.js)",
    isDemoData: true,
    overallScore: 71,
    atsScore: 79,
    sectionScores: {
      formatting: 82,
      skills: 74,
      experience: 66,
      education: 88,
      projects: 68,
    },
    technicalSkills: [
      { name: "Node.js", category: "framework", proficiencySignal: "strong", occurrences: 5 },
      { name: "Express.js", category: "framework", proficiencySignal: "strong", occurrences: 4 },
      { name: "TypeScript", category: "language", proficiencySignal: "moderate", occurrences: 3 },
      { name: "PostgreSQL", category: "database", proficiencySignal: "moderate", occurrences: 3 },
      { name: "MongoDB", category: "database", proficiencySignal: "moderate", occurrences: 3 },
      { name: "Docker", category: "tool", proficiencySignal: "mentioned", occurrences: 1 },
      { name: "Git", category: "tool", proficiencySignal: "moderate", occurrences: 2 },
    ],
    softSkills: [
      { name: "API Documentation", category: "soft", proficiencySignal: "mentioned", occurrences: 1 },
      { name: "Debugging", category: "soft", proficiencySignal: "moderate", occurrences: 2 },
    ],
    missingSkills: ["Redis / Caching", "Automated API Testing (Supertest)", "OpenAPI / Swagger", "Rate Limiting"],
    missingKeywords: [
      {
        keyword: "Database Indexing",
        category: "Databases",
        importance: "high",
        reason: "Essential backend performance optimization keyword.",
      },
      {
        keyword: "Redis",
        category: "Caching",
        importance: "medium",
        reason: "Frequently listed in Node.js backend job descriptions.",
      },
      {
        keyword: "OpenAPI / Swagger",
        category: "API Design",
        importance: "medium",
        reason: "Demonstrates structured contract-first backend collaboration.",
      },
    ],
    strengths: [
      "Clear focus on REST API architecture and relational databases.",
      "DOCX structure uses clean heading styles without nested text boxes.",
    ],
    weaknesses: [
      "No mention of authentication security practices (hashing, token expiry, RBAC).",
      "Lacks API response time or throughput metrics in project descriptions.",
    ],
    recommendations: [
      {
        id: "rec-b1",
        title: "Document security and validation patterns in backend projects",
        priority: "high",
        section: "Projects",
        description: "Mention bcrypt hashing, Zod/Joi input validation, and parameterized SQL queries.",
      },
      {
        id: "rec-b2",
        title: "Add Supertest or integration test details",
        priority: "medium",
        section: "Skills & Projects",
        description: "Include endpoint testing coverage to stand out for entry-level backend screening.",
      },
    ],
    atsChecks: [
      {
        id: "ats-b1",
        rule: "DOCX heading hierarchy",
        status: "pass",
        detail: "Uses standard paragraph and Heading 2 styles.",
      },
      {
        id: "ats-b2",
        rule: "Backend keyword alignment",
        status: "warning",
        detail: "Missing caching, testing, and API documentation keywords.",
      },
    ],
    formattingAnalysis: {
      sectionName: "Formatting & Layout",
      score: 82,
      status: "pass",
      summary: "Readable 1-page layout, though spacing before Projects is slightly tight.",
      observations: ["Consistent bullet styling across all sections."],
      recommendations: ["Add 6pt spacing above each major section header."],
    },
    experienceAnalysis: {
      sectionName: "Work & Internship Experience",
      score: 66,
      status: "warning",
      summary: "Experience leans heavily toward frontend; highlight API integration work.",
      observations: ["Only 1 bullet mentions backend contract collaboration."],
      recommendations: ["Describe schema changes or API error handling you contributed to."],
    },
    educationAnalysis: {
      sectionName: "Education",
      score: 88,
      status: "pass",
      summary: "Strong academic profile with DBMS and Operating Systems coursework.",
      observations: ["Includes relevant systems and database coursework."],
      recommendations: ["No changes needed."],
    },
    projectAnalysis: {
      sectionName: "Projects",
      score: 68,
      status: "warning",
      summary: "Projects demonstrate CRUD functionality; elevate to show reliability and scale.",
      observations: ["Lists Express and PostgreSQL projects without schema or latency details."],
      recommendations: ["Mention indexing, pagination, and structured error responses."],
    },
    bulletImprovements: [
      {
        id: "bul-b1",
        section: "Projects — E-Commerce API",
        issue: "Generic CRUD wording without reliability or performance context.",
        before: "Created backend APIs for products, users, and orders using Express and PostgreSQL.",
        after:
          "Engineered RESTful endpoints for catalog, cart, and order workflows in Express and PostgreSQL with paginated queries and transactional checkout.",
        suggestedVerbs: ["Engineered", "Structured", "Secured"],
        category: "impact",
      },
    ],
    actionVerbsToAdd: ["Engineered", "Provisioned", "Indexed", "Secured", "Benchmarked"],
    contactFields: [
      { field: "Email", present: true, detail: "Valid email detected." },
      { field: "Phone", present: true, detail: "Phone number present." },
      { field: "LinkedIn", present: true, detail: "LinkedIn URL included." },
      { field: "GitHub", present: false, detail: "GitHub link missing in this DOCX header." },
      { field: "Portfolio", present: false, detail: "Optional API documentation or portfolio link not found." },
      { field: "Location", present: true, detail: "City listed cleanly." },
    ],
    contactAnalysis: {
      sectionName: "Contact Information",
      score: 82,
      status: "warning",
      summary: "Primary contact details are present, but GitHub repository link is missing.",
      observations: [
        "Email, phone, and LinkedIn are parsed from the DOCX document body.",
        "No GitHub link found for backend code review.",
      ],
      recommendations: [
        "Add your GitHub profile URL directly beside LinkedIn in the header.",
      ],
    },
    summaryAnalysis: {
      sectionName: "Professional Summary",
      score: 68,
      status: "warning",
      summary: "Summary lists technologies but lacks backend reliability or scale signals.",
      observations: [
        "Lists Node.js and Express without mentioning database modeling or API testing.",
      ],
      recommendations: [
        "Highlight REST API design, PostgreSQL schema work, and authentication experience.",
      ],
    },
    weakVerbs: [
      {
        weakPhrase: "Created backend",
        betterVerbs: ["Engineered", "Architected", "Designed"],
        section: "Projects",
        contextNote: "Emphasizes system design over basic CRUD setup.",
      },
    ],
    missingAchievements: [
      {
        section: "Projects — E-Commerce API",
        currentObservation: "Lists endpoints without latency, query count, or test coverage.",
        suggestedMetric: "Add endpoint response times, test coverage %, or query optimization impact.",
      },
    ],
  },
];

export const DEMO_HISTORY: AnalysisHistoryItem[] = [
  {
    id: "demo-rep-frontend-01",
    fileName: "Aarav_Sharma_Frontend_Resume.pdf",
    fileType: "pdf",
    targetRole: "Frontend Software Engineer",
    analyzedAt: "2026-12-06T14:35:00.000Z",
    overallScore: 78,
    atsScore: 84,
    lastJobMatchScore: 81,
    lastMatchedJobTitle: "Junior Frontend Developer",
    isDemoData: true,
  },
  {
    id: "demo-rep-backend-02",
    fileName: "Aarav_Sharma_Backend_Draft.docx",
    fileType: "docx",
    targetRole: "Backend Developer (Node.js)",
    analyzedAt: "2026-11-28T10:15:00.000Z",
    overallScore: 71,
    atsScore: 79,
    lastJobMatchScore: 68,
    lastMatchedJobTitle: "Node.js Intern",
    isDemoData: true,
  },
];

export const SAMPLE_JOB_DESCRIPTIONS: {
  id: string;
  title: string;
  company: string;
  description: string;
}[] = [
  {
    id: "jd-frontend",
    title: "Junior Frontend Developer",
    company: "Sample Tech Co.",
    description: `We are looking for a Junior Frontend Developer to build fast, accessible web interfaces.
Requirements:
- Strong proficiency in React.js, TypeScript, and modern JavaScript (ES6+).
- Experience with Next.js App Router and Tailwind CSS.
- Familiarity with REST APIs, Git, and responsive design principles.
- Knowledge of unit testing with Jest or React Testing Library.
- Awareness of web accessibility (WCAG / ARIA) and Core Web Vitals optimization.
- Good communication and code review collaboration skills.`,
  },
  {
    id: "jd-fullstack",
    title: "Full-Stack Software Engineer (Intern / Entry)",
    company: "Sample SaaS Studio",
    description: `Join our product engineering team to build internal and customer-facing web apps.
Requirements:
- Hands-on experience with React, TypeScript, and Node.js.
- Familiarity with PostgreSQL or MongoDB database design.
- Experience building and consuming REST APIs with proper validation.
- Exposure to Docker, CI/CD pipelines (GitHub Actions), and automated testing.
- Strong problem solving and technical documentation habits.`,
  },
];

export const DEMO_INITIAL_JOB_MATCH: JobMatchResult = {
  id: "demo-jm-01",
  resumeId: "demo-rep-frontend-01",
  jobTitle: "Junior Frontend Developer",
  matchPercentage: 76,
  matchedSkills: ["React.js", "TypeScript", "JavaScript (ES6+)", "Next.js", "Tailwind CSS", "REST APIs", "Git"],
  missingSkills: ["Jest / React Testing Library", "WCAG / ARIA", "Core Web Vitals"],
  partialMatches: ["Responsive Design", "Code Review"],
  suggestions: [
    {
      title: "Add automated UI testing keywords",
      detail: "The job description explicitly requires Jest or React Testing Library. Add test coverage to one project.",
      priority: "high",
    },
    {
      title: "Include explicit accessibility terminology",
      detail: "Reference keyboard navigation, semantic HTML, or ARIA attributes in your project bullet points.",
      priority: "medium",
    },
    {
      title: "Surface Core Web Vitals or Lighthouse metrics",
      detail: "Mention LCP/CLS improvements or bundle size optimization where applicable.",
      priority: "medium",
    },
  ],
  analyzedAt: "2026-12-06T15:00:00.000Z",
  isDemoData: true,
};

export const DEMO_PUBLIC_PREVIEWS: Record<
  string,
  {
    status: "valid" | "expired";
    targetRole: string;
    analyzedAt: string;
    expiresAt: string;
    overallScore: number;
    atsScore: number;
    jobMatchScore?: number;
    sectionScores: {
      formatting: number;
      skills: number;
      experience: number;
      education: number;
      projects: number;
    };
    topStrengths: string[];
    topImprovements: string[];
    highlightedSkills: string[];
    missingKeywords: string[];
  }
> = {
  "demo-share-frontend": {
    status: "valid",
    targetRole: "Frontend Software Engineer",
    analyzedAt: "2026-12-06T14:35:00.000Z",
    expiresAt: "2027-01-15T23:59:59.000Z",
    overallScore: 78,
    atsScore: 84,
    jobMatchScore: 76,
    sectionScores: {
      formatting: 86,
      skills: 80,
      experience: 72,
      education: 88,
      projects: 76,
    },
    topStrengths: [
      "Single-column ATS layout with standard section headings.",
      "Strong core frontend stack visibility (React, TypeScript, Next.js, Tailwind CSS).",
      "Clear academic credentials and project deployment references.",
    ],
    topImprovements: [
      "Quantify engineering impact in internship and project bullets.",
      "Add unit/UI testing keywords (Jest / Vitest / React Testing Library).",
      "Standardize date formatting across all entries to Month YYYY.",
    ],
    highlightedSkills: ["React.js", "TypeScript", "Next.js", "Tailwind CSS", "REST APIs", "PostgreSQL"],
    missingKeywords: ["Core Web Vitals", "Jest / Vitest", "WCAG 2.1 / ARIA", "CI/CD"],
  },
  "demo-share-expired": {
    status: "expired",
    targetRole: "Backend Developer (Node.js)",
    analyzedAt: "2026-10-01T10:00:00.000Z",
    expiresAt: "2026-10-15T10:00:00.000Z",
    overallScore: 71,
    atsScore: 79,
    sectionScores: {
      formatting: 82,
      skills: 74,
      experience: 66,
      education: 88,
      projects: 68,
    },
    topStrengths: [],
    topImprovements: [],
    highlightedSkills: [],
    missingKeywords: [],
  },
};
