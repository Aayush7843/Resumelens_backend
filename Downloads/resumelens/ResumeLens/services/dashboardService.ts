import { API_ENDPOINTS, apiRequest, isBackendConfigured } from "./api";
import { AnalysisHistoryItem } from "@/types/resume";

export interface DashboardStats {
  totalResumes: number;
  latestOverallScore: number | null;
  latestAtsScore: number | null;
  averageResumeScore: number;
  totalJobMatches: number;
  recentAnalyses: AnalysisHistoryItem[];
}

export interface DashboardActivity {
  id: string;
  type: "resume-analysis" | "job-match";
  title: string;
  score: number;
  createdAt: string;
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    if (!isBackendConfigured()) {
      return {
        totalResumes: 0,
        latestOverallScore: 0,
        latestAtsScore: 0,
        averageResumeScore: 0,
        totalJobMatches: 0,
        recentAnalyses: [],
      };
    }
    return apiRequest<DashboardStats>(API_ENDPOINTS.dashboard.stats, { method: "GET" });
  },

  async getRecentActivity(): Promise<DashboardActivity[]> {
    if (!isBackendConfigured()) return [];
    return apiRequest<DashboardActivity[]>(API_ENDPOINTS.dashboard.recentActivity, {
      method: "GET",
    });
  },
};
