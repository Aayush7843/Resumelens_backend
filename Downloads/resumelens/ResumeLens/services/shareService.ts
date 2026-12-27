import { DEMO_PUBLIC_PREVIEWS } from "@/data/demoResumes";
import { ApiResponse } from "@/types/api";
import { PublicSharePreview, ResumeAnalysisReport, ShareLink } from "@/types/resume";
import { API_ENDPOINTS, ENABLE_DEMO_FALLBACK, apiRequest, isBackendConfigured } from "./api";

const DEMO_SHARES_KEY = "ara_demo_shares_v1";

function readDemoShares(): Record<string, PublicSharePreview> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DEMO_SHARES_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, PublicSharePreview>;
  } catch {
    return {};
  }
}

function saveDemoShare(preview: PublicSharePreview): void {
  if (typeof window === "undefined") return;
  try {
    const existing = readDemoShares();
    existing[preview.id] = preview;
    window.localStorage.setItem(DEMO_SHARES_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Converts a full report into a sanitized public preview with zero PII
 * (no email, phone, address, or raw resume text).
 */
export function buildSanitizedPreview(
  report: ResumeAnalysisReport,
  shareId: string,
  expiresAt: string
): PublicSharePreview {
  return {
    id: shareId,
    status: "valid",
    targetRole: report.targetRole,
    analyzedAt: report.analyzedAt,
    expiresAt,
    overallScore: report.overallScore,
    atsScore: report.atsScore,
    jobMatchScore: report.jobMatchSnapshot?.matchPercentage,
    sectionScores: report.sectionScores,
    topStrengths: report.strengths.slice(0, 3),
    topImprovements: report.recommendations.slice(0, 4).map((r) => r.title),
    highlightedSkills: report.technicalSkills.slice(0, 8).map((s) => s.name),
    missingKeywords: report.missingKeywords.map((k) => k.keyword),
    isDemoData: report.isDemoData,
  };
}

export const shareService = {
  async createShareLink(report: ResumeAnalysisReport): Promise<ApiResponse<ShareLink>> {
    if (isBackendConfigured()) {
      const link = await apiRequest<ShareLink>(API_ENDPOINTS.share.create, {
        method: "POST",
        body: { reportId: report.id },
      });
      return { data: link, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
    const shareId = `share-${report.id.replace(/[^a-zA-Z0-9-]/g, "").slice(-10)}-${Date.now().toString(36)}`;
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const sanitized = buildSanitizedPreview(report, shareId, expiresAt);
    saveDemoShare(sanitized);

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return {
      data: {
        id: shareId,
        reportId: report.id,
        url: `${origin}/preview/${shareId}`,
        createdAt,
        expiresAt,
        isDemoData: true,
      },
      isDemo: true,
      message: "Sanitized preview link generated locally in Demo Mode.",
    };
  },

  async getPublicPreview(id: string): Promise<ApiResponse<PublicSharePreview>> {
    if (isBackendConfigured()) {
      const preview = await apiRequest<PublicSharePreview>(API_ENDPOINTS.share.preview(id), {
        method: "GET",
      });
      return { data: preview, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 350));

    const localShares = readDemoShares();
    const localMatch = localShares[id];
    if (localMatch) {
      const isExpired = new Date(localMatch.expiresAt).getTime() < Date.now();
      return {
        data: isExpired ? { ...localMatch, status: "expired" } : localMatch,
        isDemo: true,
      };
    }

    const builtIn = DEMO_PUBLIC_PREVIEWS[id];
    if (builtIn) {
      return {
        data: {
          id,
          ...builtIn,
          isDemoData: true,
        },
        isDemo: true,
      };
    }

    return {
      data: {
        id,
        status: "invalid",
        targetRole: "",
        analyzedAt: new Date().toISOString(),
        expiresAt: new Date().toISOString(),
        overallScore: 0,
        atsScore: 0,
        sectionScores: { formatting: 0, skills: 0, experience: 0, education: 0, projects: 0 },
        topStrengths: [],
        topImprovements: [],
        highlightedSkills: [],
        missingKeywords: [],
        isDemoData: true,
      },
      isDemo: true,
    };
  },

  async revokeShareLink(link: ShareLink): Promise<ApiResponse<{ revoked: boolean }>> {
    if (isBackendConfigured()) {
      const result = await apiRequest<{ revoked: boolean }>(API_ENDPOINTS.share.revoke(link.id), {
        method: "DELETE",
        headers: link.revokeToken
          ? { "X-Share-Revoke-Token": link.revokeToken }
          : undefined,
      });
      return { data: result, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) throw new Error("Backend API is not configured.");
    const shares = readDemoShares();
    delete shares[link.id];
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(DEMO_SHARES_KEY, JSON.stringify(shares));
      } catch {
        throw new Error("Could not revoke the local demo share link.");
      }
    }
    return { data: { revoked: true }, isDemo: true };
  },
};
