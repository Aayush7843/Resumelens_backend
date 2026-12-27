import { DEMO_REPORTS } from "@/data/demoResumes";
import { ApiResponse } from "@/types/api";
import { AnalysisHistoryItem, ResumeAnalysisReport } from "@/types/resume";
import { API_ENDPOINTS, ENABLE_DEMO_FALLBACK, apiRequest, isBackendConfigured } from "./api";

export interface ProgressTrendPoint {
  label: string;
  overall: number;
  ats: number;
  analyzedAt: string;
}

export const analysisService = {
  async getReportById(id: string): Promise<ApiResponse<ResumeAnalysisReport>> {
    if (isBackendConfigured()) {
      const report = await apiRequest<ResumeAnalysisReport>(API_ENDPOINTS.resume.detail(id), {
        method: "GET",
      });
      return { data: report, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    const found = DEMO_REPORTS.find((r) => r.id === id) ?? DEMO_REPORTS[0];
    return {
      data: found,
      isDemo: true,
    };
  },

  buildImprovementTrend(history: AnalysisHistoryItem[]): ProgressTrendPoint[] {
    const ordered = [...history].sort(
      (a, b) => new Date(a.analyzedAt).getTime() - new Date(b.analyzedAt).getTime()
    );
    return ordered.map((item, idx) => ({
      label: item.fileName.replace(/\.(pdf|docx)$/i, "").slice(0, 14) || `Draft ${idx + 1}`,
      overall: item.overallScore,
      ats: item.atsScore,
      analyzedAt: item.analyzedAt,
    }));
  },
};
