import {
  DEMO_HISTORY,
  DEMO_REPORTS,
} from "@/data/demoResumes";
import { ApiResponse } from "@/types/api";
import {
  AnalysisHistoryItem,
  JobMatchRequest,
  JobMatchResult,
  PriorityLevel,
  QuickReport,
  ResumeAnalysisReport,
  ResumeFileFormat,
  UploadResumeResponse,
} from "@/types/resume";
import {
  API_ENDPOINTS,
  ENABLE_DEMO_FALLBACK,
  apiUpload,
  apiRequest,
  apiRequestWithMetadata,
  isBackendConfigured,
} from "./api";

const PENDING_SCAN_STORAGE_KEY = "ara_pending_public_scan_v1";

const COMMON_SKILL_DICTIONARY = [
  "React",
  "React.js",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "HTML5",
  "CSS3",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "Python",
  "Java",
  "C++",
  "SQL",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "Git",
  "GitHub Actions",
  "CI/CD",
  "REST API",
  "REST APIs",
  "GraphQL",
  "Jest",
  "Vitest",
  "React Testing Library",
  "Playwright",
  "Cypress",
  "WCAG",
  "ARIA",
  "Accessibility",
  "Core Web Vitals",
  "Responsive Design",
  "Redux",
  "Zustand",
  "Prisma",
  "Linux",
  "Agile",
  "Code Review",
  "Documentation",
  "Problem Solving",
];

function extractKeywordsFromText(text: string): string[] {
  const normalized = text.toLowerCase();
  const matched: string[] = [];

  for (const term of COMMON_SKILL_DICTIONARY) {
    const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (regex.test(normalized)) {
      matched.push(term);
    }
  }

  return Array.from(new Set(matched));
}

function buildDemoJobMatch(
  report: ResumeAnalysisReport,
  request: JobMatchRequest
): JobMatchResult {
  const resumeTerms = new Set([
    ...report.technicalSkills.map((s) => s.name.toLowerCase()),
    ...report.softSkills.map((s) => s.name.toLowerCase()),
  ]);

  const jdKeywords = extractKeywordsFromText(request.jobDescription);
  const effectiveKeywords =
    jdKeywords.length > 0
      ? jdKeywords
      : ["React.js", "TypeScript", "REST APIs", "Git", "Unit Testing", "Accessibility"];

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  const partialMatches: string[] = [];

  for (const kw of effectiveKeywords) {
    const lowerKw = kw.toLowerCase();
    const exactFound = Array.from(resumeTerms).some(
      (r) => r === lowerKw || r.includes(lowerKw) || lowerKw.includes(r.replace(".js", ""))
    );
    if (exactFound) {
      matchedSkills.push(kw);
    } else if (
      (lowerKw === "rest api" && resumeTerms.has("rest apis")) ||
      (lowerKw === "accessibility" && report.missingSkills.some((m) => m.toLowerCase().includes("accessibility")))
    ) {
      partialMatches.push(kw);
    } else {
      missingSkills.push(kw);
    }
  }

  const total = effectiveKeywords.length || 1;
  const rawScore = Math.round(
    ((matchedSkills.length + partialMatches.length * 0.5) / total) * 100
  );
  const matchPercentage = Math.max(20, Math.min(96, rawScore));

  const suggestions: { title: string; detail: string; priority: PriorityLevel }[] = [];
  if (missingSkills.length > 0) {
    suggestions.push({
      title: `Address ${missingSkills.slice(0, 3).join(", ")} gaps`,
      detail:
        "Add genuine experience or project bullets covering these job requirements where applicable, or highlight transferable skills.",
      priority: "high",
    });
  }
  suggestions.push({
    title: "Mirror job title and core domain terminology",
    detail: `Include "${request.jobTitle}" or closely aligned phrasing in your top summary and primary project bullets.`,
    priority: "medium",
  });
  if (matchedSkills.length > 0) {
    suggestions.push({
      title: "Quantify your strongest matched skills",
      detail: `Your resume already includes ${matchedSkills.slice(0, 3).join(", ")}. Strengthen those bullets with metrics or scope.`,
      priority: "low",
    });
  }

  return {
    id: `demo-jm-${Date.now()}`,
    resumeId: report.id,
    jobTitle: request.jobTitle.trim() || "Target Role",
    matchPercentage,
    matchedSkills,
    missingSkills,
    partialMatches,
    suggestions,
    analyzedAt: new Date().toISOString(),
    isDemoData: true,
  };
}

export function savePendingPublicScan(report: ResumeAnalysisReport): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_SCAN_STORAGE_KEY, JSON.stringify(report));
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingPublicScan(reportId?: string | null): ResumeAnalysisReport | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_SCAN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ResumeAnalysisReport;
    if (reportId && parsed.id !== reportId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingPublicScan(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_SCAN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

type HistoryQuery = {
  search?: string;
  fileType?: "pdf" | "docx";
  sort?: "date" | "score";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
};

async function fetchHistoryPage(options: HistoryQuery = {}): Promise<{
  data: { items: AnalysisHistoryItem[]; total: number };
  isDemo: boolean;
}> {
  if (isBackendConfigured()) {
    const query = new URLSearchParams();
    if (options.search) query.set("search", options.search);
    if (options.fileType) query.set("fileType", options.fileType);
    if (options.sort) query.set("sort", options.sort);
    if (options.order) query.set("order", options.order);
    if (options.page) query.set("page", String(options.page));
    if (options.limit) query.set("limit", String(options.limit));
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiRequestWithMetadata<AnalysisHistoryItem[]>(
      `${API_ENDPOINTS.resume.history}${suffix}`,
      { method: "GET" }
    );
    return {
      data: {
        items: response.data,
        total: Number(response.headers.get("X-Total-Count") ?? response.data.length),
      },
      isDemo: false,
    };
  }
  if (!ENABLE_DEMO_FALLBACK) throw new Error("Backend API is not configured.");

  let items = DEMO_HISTORY.filter((item) => {
    const query = options.search?.trim().toLowerCase();
    const matchesText =
      !query ||
      item.fileName.toLowerCase().includes(query) ||
      item.targetRole.toLowerCase().includes(query);
    return matchesText && (!options.fileType || item.fileType === options.fileType);
  });
  const direction = options.order === "asc" ? 1 : -1;
  items = items.slice().sort((a, b) =>
    options.sort === "score"
      ? (a.overallScore - b.overallScore) * direction
      : (new Date(a.analyzedAt).getTime() - new Date(b.analyzedAt).getTime()) * direction
  );
  const total = items.length;
  const page = options.page ?? 1;
  const limit = options.limit ?? 100;
  return { data: { items: items.slice((page - 1) * limit, page * limit), total }, isDemo: true };
}

export const resumeService = {
  async uploadResume(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<ApiResponse<UploadResumeResponse>> {
    const ext = file.name.split(".").pop()?.toLowerCase() === "docx" ? "docx" : "pdf";

    if (isBackendConfigured()) {
      const formData = new FormData();
      formData.append("file", file);
      const data = await apiUpload<UploadResumeResponse>(API_ENDPOINTS.resume.upload, formData, onProgress);
      return { data, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    for (const pct of [20, 48, 76, 100]) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      onProgress?.(pct);
    }

    return {
      data: {
        resumeId: `demo-upload-${Date.now()}`,
        fileName: file.name,
        fileSizeBytes: file.size,
        fileType: ext as ResumeFileFormat,
        uploadedAt: new Date().toISOString(),
        isDemoData: true,
      },
      isDemo: true,
      message: "File validated locally. Displaying sample analysis because no backend is connected.",
    };
  },

  async quickScan(params: {
    file: File;
    targetRole?: string;
    jobDescription?: string;
    onProgress?: (percent: number) => void;
  }): Promise<ApiResponse<QuickReport>> {
    const ext = (params.file.name.split(".").pop()?.toLowerCase() === "docx"
      ? "docx"
      : "pdf") as ResumeFileFormat;
    const cleanJd = params.jobDescription?.trim() ?? "";
    const cleanRole = params.targetRole?.trim() || "Frontend Software Engineer";

    if (isBackendConfigured()) {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("targetRole", cleanRole);
      if (cleanJd.length > 0) {
        formData.append("jobDescription", cleanJd);
      }
      const data = await apiUpload<QuickReport>(
        API_ENDPOINTS.resume.quickScan,
        formData,
        params.onProgress
      );
      return { data, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    for (const pct of [22, 54, 82, 100]) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      params.onProgress?.(pct);
    }

    const useBackendTemplate =
      cleanRole.toLowerCase().includes("backend") || ext === "docx";
    const template = useBackendTemplate ? DEMO_REPORTS[1] : DEMO_REPORTS[0];
    const scanId = `scan-${Date.now()}`;
    const analyzedAt = new Date().toISOString();

    const fullReportDraft: ResumeAnalysisReport = {
      ...template,
      id: scanId,
      fileName: params.file.name,
      fileSizeBytes: params.file.size,
      fileType: ext,
      targetRole: cleanRole,
      analyzedAt,
      isDemoData: true,
    };

    let jobMatchScore: number | undefined;
    let matchedJobKeywords: string[] | undefined;
    let missingJobKeywords: string[] | undefined;

    if (cleanJd.length > 0) {
      const jdMatch = buildDemoJobMatch(fullReportDraft, {
        resumeId: scanId,
        jobTitle: cleanRole,
        jobDescription: cleanJd,
      });
      jobMatchScore = jdMatch.matchPercentage;
      matchedJobKeywords = jdMatch.matchedSkills;
      missingJobKeywords = jdMatch.missingSkills;
      fullReportDraft.jobMatchSnapshot = jdMatch;
    }

    savePendingPublicScan(fullReportDraft);

    const formattingIssues = fullReportDraft.atsChecks
      .filter((check) => check.status !== "pass")
      .map((check) => `${check.rule}: ${check.detail}`);

    const quickReport: QuickReport = {
      id: scanId,
      fileName: params.file.name,
      fileSizeBytes: params.file.size,
      fileType: ext,
      targetRole: cleanRole,
      analyzedAt,
      overallScore: fullReportDraft.overallScore,
      atsScore: fullReportDraft.atsScore,
      jobMatchScore,
      matchedJobKeywords,
      missingJobKeywords,
      topIssues: fullReportDraft.recommendations.slice(0, 4).map((rec) => ({
        title: rec.title,
        priority: rec.priority,
        section: rec.section,
        detail: rec.description,
      })),
      missingKeywords: fullReportDraft.missingKeywords.map((kw) => kw.keyword),
      weakActionVerbs: fullReportDraft.weakVerbs.map(
        (v) => `"${v.weakPhrase}" → try ${v.betterVerbs.slice(0, 2).join(" / ")}`
      ),
      formattingIssues:
        formattingIssues.length > 0
          ? formattingIssues
          : ["Minor date formatting inconsistency detected across experience entries."],
      missingAchievements: fullReportDraft.missingAchievements.map(
        (m) => `${m.section}: ${m.suggestedMetric}`
      ),
      generalSuggestions: [
        ...fullReportDraft.summaryAnalysis.recommendations,
        ...fullReportDraft.experienceAnalysis.recommendations.slice(0, 1),
      ],
      fullReportDraft,
      isDemoData: true,
    };

    return {
      data: quickReport,
      isDemo: true,
      message:
        "File validated in your browser. Showing clearly labeled DEMO DATA quick scan until backend parsing is connected.",
    };
  },

  async claimPublicScan(reportId: string): Promise<ApiResponse<ResumeAnalysisReport>> {
    if (isBackendConfigured()) {
      const report = await apiRequest<ResumeAnalysisReport>(API_ENDPOINTS.resume.claim(reportId), {
        method: "POST",
      });
      clearPendingPublicScan();
      return { data: report, isDemo: false };
    }

    const pending = getPendingPublicScan(reportId) ?? getPendingPublicScan();
    if (pending) {
      clearPendingPublicScan();
      return { data: pending, isDemo: true };
    }

    return { data: DEMO_REPORTS[0], isDemo: true };
  },

  async analyzeResume(params: {
    resumeId: string;
    fileName: string;
    fileSizeBytes: number;
    fileType: ResumeFileFormat;
    targetRole: string;
    jobDescription?: string;
  }): Promise<ApiResponse<ResumeAnalysisReport>> {
    if (isBackendConfigured()) {
      const report = await apiRequest<ResumeAnalysisReport>(API_ENDPOINTS.resume.analyze, {
        method: "POST",
        body: params,
      });
      return { data: report, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 650));

    const template =
      params.targetRole.toLowerCase().includes("backend") || params.fileType === "docx"
        ? DEMO_REPORTS[1]
        : DEMO_REPORTS[0];

    const demoReport: ResumeAnalysisReport = {
      ...template,
      id: params.resumeId,
      fileName: params.fileName,
      fileSizeBytes: params.fileSizeBytes,
      fileType: params.fileType,
      targetRole: params.targetRole.trim() || template.targetRole,
      analyzedAt: new Date().toISOString(),
      isDemoData: true,
    };

    if (params.jobDescription && params.jobDescription.trim().length > 0) {
      demoReport.jobMatchSnapshot = buildDemoJobMatch(demoReport, {
        resumeId: demoReport.id,
        jobTitle: demoReport.targetRole,
        jobDescription: params.jobDescription.trim(),
      });
    }

    return {
      data: demoReport,
      isDemo: true,
      message: "Demo report generated locally. Connect backend API for real document parsing.",
    };
  },

  async matchJobDescription(
    request: JobMatchRequest,
    activeReport: ResumeAnalysisReport
  ): Promise<ApiResponse<JobMatchResult>> {
    if (isBackendConfigured()) {
      const result = await apiRequest<JobMatchResult>(API_ENDPOINTS.resume.jobMatch, {
        method: "POST",
        body: request,
      });
      return { data: result, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
    const result = buildDemoJobMatch(activeReport, request);
    return {
      data: result,
      isDemo: true,
      message: "Matched using client-side demo keyword comparison.",
    };
  },

  async getHistory(options?: {
    search?: string;
    fileType?: "pdf" | "docx";
    sort?: "date" | "score";
    order?: "asc" | "desc";
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<AnalysisHistoryItem[]>> {
    const result = await fetchHistoryPage(options);
    return { data: result.data.items, isDemo: result.isDemo };
  },

  async getHistoryPage(options?: HistoryQuery): Promise<ApiResponse<{ items: AnalysisHistoryItem[]; total: number }>> {
    const result = await fetchHistoryPage(options);
    return { data: result.data, isDemo: result.isDemo };
  },

  async getJobMatchHistory(): Promise<ApiResponse<JobMatchResult[]>> {
    if (isBackendConfigured()) {
      const history = await apiRequest<JobMatchResult[]>(API_ENDPOINTS.jobMatch.history, {
        method: "GET",
      });
      return { data: history, isDemo: false };
    }
    return { data: [], isDemo: true };
  },

  async deleteHistoryItem(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    if (isBackendConfigured()) {
      const res = await apiRequest<{ deleted: boolean }>(API_ENDPOINTS.resume.delete(id), {
        method: "DELETE",
      });
      return { data: res, isDemo: false };
    }

    return {
      data: { deleted: true },
      isDemo: true,
      message: "Removed from local demo history.",
    };
  },
};
