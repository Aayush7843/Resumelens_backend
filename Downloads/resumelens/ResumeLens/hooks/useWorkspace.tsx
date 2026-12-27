"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DEFAULT_USER_SETTINGS,
  DEMO_HISTORY,
  DEMO_INITIAL_JOB_MATCH,
  DEMO_REPORTS,
  DEMO_USER,
} from "@/data/demoResumes";
import { isBackendConfigured } from "@/services/api";
import {
  authService,
  clearAuthSession,
  getStoredUserProfile,
  hasActiveSession,
} from "@/services/authService";
import { analysisService } from "@/services/analysisService";
import {
  getPendingPublicScan,
  resumeService,
} from "@/services/resumeService";
import {
  AnalysisHistoryItem,
  JobMatchResult,
  QuickReport,
  ResumeAnalysisReport,
} from "@/types/resume";
import { ThemePreference, UserProfile, UserSettings } from "@/types/user";

interface WorkspaceContextValue {
  isHydrated: boolean;
  isAuthenticated: boolean;
  backendConnected: boolean;
  user: UserProfile;
  settings: UserSettings;
  reports: ResumeAnalysisReport[];
  activeReport: ResumeAnalysisReport;
  history: AnalysisHistoryItem[];
  lastJobMatch: JobMatchResult;
  lastQuickScan: QuickReport | null;
  setLastQuickScan: (quick: QuickReport | null) => void;
  setAuthenticatedSession: (profile: UserProfile) => void;
  signOutUser: () => Promise<void>;
  setActiveReportById: (id: string) => void;
  addAnalyzedReport: (report: ResumeAnalysisReport) => void;
  claimScanIntoWorkspace: (reportId?: string | null) => Promise<void>;
  deleteHistoryRecord: (id: string) => Promise<void>;
  syncHistoryFromServer: (items: AnalysisHistoryItem[]) => void;
  setLastJobMatch: (result: JobMatchResult) => void;
  updateUserProfileState: (partial: Partial<UserProfile>) => Promise<void>;
  updateSettingsState: (partial: Partial<UserSettings>) => void;
  resetDemoWorkspace: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const STORAGE_REPORTS_KEY = "ara_demo_reports_v1";
const STORAGE_HISTORY_KEY = "ara_demo_history_v1";
const STORAGE_ACTIVE_ID_KEY = "ara_active_report_id_v1";
const STORAGE_SETTINGS_KEY = "ara_user_settings_v1";
const STORAGE_OWNER_KEY = "ara_workspace_owner_v1";

const EMPTY_SECTION = {
  sectionName: "No analysis yet",
  score: 0,
  status: "warning" as const,
  summary: "Upload a resume to generate a report.",
  observations: [],
  recommendations: [],
};

const EMPTY_REPORT: ResumeAnalysisReport = {
  id: "",
  fileName: "No resume analyzed yet",
  fileSizeBytes: 0,
  fileType: "pdf",
  analyzedAt: "",
  targetRole: "No target role selected",
  isDemoData: false,
  overallScore: 0,
  atsScore: 0,
  sectionScores: { formatting: 0, skills: 0, experience: 0, education: 0, projects: 0 },
  technicalSkills: [],
  softSkills: [],
  missingSkills: [],
  missingKeywords: [],
  strengths: [],
  weaknesses: [],
  recommendations: [],
  atsChecks: [],
  contactFields: [],
  contactAnalysis: { ...EMPTY_SECTION },
  summaryAnalysis: { ...EMPTY_SECTION },
  formattingAnalysis: { ...EMPTY_SECTION },
  experienceAnalysis: { ...EMPTY_SECTION },
  educationAnalysis: { ...EMPTY_SECTION },
  projectAnalysis: { ...EMPTY_SECTION },
  weakVerbs: [],
  missingAchievements: [],
  bulletImprovements: [],
  actionVerbsToAdd: [],
};

const EMPTY_JOB_MATCH: JobMatchResult = {
  id: "",
  resumeId: "",
  jobTitle: "No job match yet",
  matchPercentage: 0,
  matchedSkills: [],
  missingSkills: [],
  partialMatches: [],
  suggestions: [],
  analyzedAt: "",
  isDemoData: false,
};

function applyThemeToDocument(theme: ThemePreference, palette?: string) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  let isDark = false;
  if (theme === "dark") {
    isDark = true;
  } else if (theme === "light") {
    isDark = false;
  } else {
    isDark =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
  root.dataset.palette = palette || "indigo";
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const backendConnected = isBackendConfigured();
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEMO_USER);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [reports, setReports] = useState<ResumeAnalysisReport[]>(backendConnected ? [] : DEMO_REPORTS);
  const [activeReportId, setActiveReportId] = useState<string>(backendConnected ? "" : DEMO_REPORTS[0].id);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>(backendConnected ? [] : DEMO_HISTORY);
  const [lastJobMatch, setLastJobMatch] = useState<JobMatchResult>(
    backendConnected ? EMPTY_JOB_MATCH : DEMO_INITIAL_JOB_MATCH
  );
  const [lastQuickScan, setLastQuickScan] = useState<QuickReport | null>(null);

  useEffect(() => {
    // Keep each storage read independent: one malformed entry must not block
    // the rest of the workspace from hydrating.
    setIsAuthenticated(!backendConnected && hasActiveSession());

    const storedUser = getStoredUserProfile();
    if (storedUser) setUser(storedUser);
    let ownsCachedWorkspace = false;
    try {
      const owner = window.localStorage.getItem(STORAGE_OWNER_KEY);
      ownsCachedWorkspace = Boolean(
        storedUser?.email && owner && owner === storedUser.email.trim().toLowerCase()
      );
    } catch {
      ownsCachedWorkspace = false;
    }

    try {
      const rawSettings = ownsCachedWorkspace
        ? window.localStorage.getItem(STORAGE_SETTINGS_KEY)
        : null;
      if (rawSettings) {
        const parsedSettings = JSON.parse(rawSettings) as Partial<UserSettings>;
        const nextSettings: UserSettings = {
          ...DEFAULT_USER_SETTINGS,
          ...parsedSettings,
        };
        // Plum was retired in favour of Forest: migrate old saved preferences.
        if ((nextSettings.colorPalette as string | undefined) === "plum") {
          nextSettings.colorPalette = "indigo";
        }
        setSettings(nextSettings);
        applyThemeToDocument(nextSettings.theme, nextSettings.colorPalette);
      } else {
        applyThemeToDocument(DEFAULT_USER_SETTINGS.theme, DEFAULT_USER_SETTINGS.colorPalette);
      }
    } catch {
      applyThemeToDocument(DEFAULT_USER_SETTINGS.theme, DEFAULT_USER_SETTINGS.colorPalette);
    }

    if (!backendConnected && hasActiveSession() && storedUser && !ownsCachedWorkspace) {
      // Never show a previous account's cached workspace when its owner
      // marker is missing or belongs to another account.
      setReports([]);
      setHistory([]);
      setActiveReportId("");
    }

    try {
      const rawReports = !backendConnected && ownsCachedWorkspace
        ? window.localStorage.getItem(STORAGE_REPORTS_KEY)
        : null;
      if (rawReports) {
        const parsedReports = JSON.parse(rawReports) as ResumeAnalysisReport[];
        if (Array.isArray(parsedReports) && parsedReports.length > 0) setReports(parsedReports);
      }
    } catch {
      // Ignore malformed report cache; other workspace data can still load.
    }

    try {
      const rawHistory = !backendConnected && ownsCachedWorkspace
        ? window.localStorage.getItem(STORAGE_HISTORY_KEY)
        : null;
      if (rawHistory) {
        const parsedHistory = JSON.parse(rawHistory) as AnalysisHistoryItem[];
        if (Array.isArray(parsedHistory)) setHistory(parsedHistory);
      }
    } catch {
      // Ignore malformed history cache; other workspace data can still load.
    }

    try {
      const storedActiveId = !backendConnected && ownsCachedWorkspace
        ? window.localStorage.getItem(STORAGE_ACTIVE_ID_KEY)
        : null;
      if (storedActiveId) setActiveReportId(storedActiveId);
    } catch {
      // Ignore storage access errors.
    }

    if (backendConnected) {
      setReports([]);
      setHistory([]);
      setActiveReportId("");
      if (storedUser) {
        void authService
          .getCurrentUser()
          .then((profile) => {
            setUser(profile);
            setIsAuthenticated(true);
          })
          .catch((error: unknown) => {
            console.error("Could not restore the backend session:", error);
            clearAuthSession();
            setUser(DEMO_USER);
            setIsAuthenticated(false);
          })
          .finally(() => setIsHydrated(true));
        return;
      }
    }

    setIsHydrated(true);
  }, [backendConnected]);

  useEffect(() => {
    if (settings.theme !== "system" || typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeToDocument("system", settings.colorPalette);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [settings.theme, settings.colorPalette]);

  const clearWorkspaceCache = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_REPORTS_KEY);
      window.localStorage.removeItem(STORAGE_HISTORY_KEY);
      window.localStorage.removeItem(STORAGE_ACTIVE_ID_KEY);
      window.localStorage.removeItem(STORAGE_SETTINGS_KEY);
      window.localStorage.removeItem(STORAGE_OWNER_KEY);
    } catch {
      // The in-memory workspace is still cleared if browser storage is unavailable.
    }
  }, []);

  const clearUserWorkspace = useCallback(() => {
    clearWorkspaceCache();
    setReports([]);
    setHistory([]);
    setActiveReportId("");
    setSettings(DEFAULT_USER_SETTINGS);
    setLastJobMatch(backendConnected ? EMPTY_JOB_MATCH : DEMO_INITIAL_JOB_MATCH);
    setLastQuickScan(null);
    applyThemeToDocument(DEFAULT_USER_SETTINGS.theme, DEFAULT_USER_SETTINGS.colorPalette);
  }, [backendConnected, clearWorkspaceCache]);

  const setAuthenticatedSession = useCallback((profile: UserProfile) => {
    const currentEmail = user.email.trim().toLowerCase();
    const nextEmail = profile.email.trim().toLowerCase();
    if (currentEmail && nextEmail && currentEmail !== nextEmail) {
      clearUserWorkspace();
    }
    try {
      window.localStorage.setItem(STORAGE_OWNER_KEY, profile.email.trim().toLowerCase());
    } catch {
      // Account isolation remains enforced in memory for this session.
    }
    setUser(profile);
    setIsAuthenticated(true);
  }, [user.email, clearUserWorkspace]);

  const signOutUser = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearUserWorkspace();
      setIsAuthenticated(false);
      setUser(DEMO_USER);
    }
  }, [clearUserWorkspace]);

  const activeReport =
    reports.find((r) => r.id === activeReportId) ??
    reports[0] ??
    (backendConnected ? EMPTY_REPORT : DEMO_REPORTS[0]);

  const setActiveReportById = useCallback((id: string) => {
    setActiveReportId(id);
    if (backendConnected && !reports.some((report) => report.id === id)) {
      void analysisService
        .getReportById(id)
        .then(({ data }) => {
          setReports((previous) => [data, ...previous.filter((report) => report.id !== data.id)]);
          if (data.jobMatchSnapshot) setLastJobMatch(data.jobMatchSnapshot);
        })
        .catch((error: unknown) => {
          console.error("Could not open the selected resume report:", error);
        });
    }
    try {
      window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
      window.localStorage.setItem(STORAGE_ACTIVE_ID_KEY, id);
    } catch {
      // Ignore storage error
    }
  }, [backendConnected, reports, user.email]);

  const addAnalyzedReport = useCallback((report: ResumeAnalysisReport) => {
    setReports((prev) => {
      // Each analysis has its own report ID, so a re-analysis is retained as
      // a new revision while an already-added report is updated idempotently.
      const next = [report, ...prev.filter((r) => r.id !== report.id)].sort(
        (a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
      );
      if (!backendConnected) {
        try {
          window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
          window.localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
      }
      return next;
    });

    const historyItem: AnalysisHistoryItem = {
      id: report.id,
      fileName: report.fileName,
      fileType: report.fileType,
      targetRole: report.targetRole,
      analyzedAt: report.analyzedAt,
      overallScore: report.overallScore,
      atsScore: report.atsScore,
      lastJobMatchScore: report.jobMatchSnapshot?.matchPercentage,
      lastMatchedJobTitle: report.jobMatchSnapshot?.jobTitle,
      isDemoData: report.isDemoData,
    };

    setHistory((prev) => {
      // Preserve older analyses; only de-duplicate the same report ID.
      const next = [historyItem, ...prev.filter((h) => h.id !== historyItem.id)].sort(
        (a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
      );
      if (!backendConnected) {
        try {
          window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
          window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
      }
      return next;
    });

    if (report.jobMatchSnapshot) {
      setLastJobMatch(report.jobMatchSnapshot);
    }

    setActiveReportId(report.id);
    try {
      window.localStorage.setItem(STORAGE_ACTIVE_ID_KEY, report.id);
    } catch {
      // Ignore
    }
  }, [backendConnected, user.email]);

  const claimScanIntoWorkspace = useCallback(
    async (reportId?: string | null) => {
      const pendingLocal = getPendingPublicScan(reportId);
      if (pendingLocal) {
        const res = await resumeService.claimPublicScan(pendingLocal.id);
        addAnalyzedReport(res.data);
      } else if (reportId && backendConnected) {
        const res = await resumeService.claimPublicScan(reportId);
        addAnalyzedReport(res.data);
      }
    },
    [addAnalyzedReport, backendConnected]
  );

  const syncHistoryFromServer = useCallback((items: AnalysisHistoryItem[]) => {
    const next = (Array.isArray(items) ? items : []).slice().sort(
      (a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
    );
    setHistory(next);
    if (!backendConnected) {
      try {
        window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
        window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Keep the in-memory history usable when browser storage is unavailable.
      }
    }
  }, [backendConnected, user.email]);

  const deleteHistoryRecord = useCallback(async (id: string) => {
    await resumeService.deleteHistoryItem(id);
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (!backendConnected) {
        try {
          window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
          window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
      }
      return next;
    });
    setReports((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (activeReportId === id) setActiveReportId(next[0]?.id ?? "");
      if (!backendConnected) {
        try {
          window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
          window.localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(next));
          if (activeReportId === id) {
            if (next[0]) window.localStorage.setItem(STORAGE_ACTIVE_ID_KEY, next[0].id);
            else window.localStorage.removeItem(STORAGE_ACTIVE_ID_KEY);
          }
        } catch {
          // Ignore
        }
      }
      return next;
    });
  }, [activeReportId, backendConnected, user.email]);

  const updateUserProfileState = useCallback(async (partial: Partial<UserProfile>) => {
    const res = await authService.updateProfile(partial);
    setUser(res.data);
  }, []);

  const updateSettingsState = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      applyThemeToDocument(next.theme, next.colorPalette);
      try {
        window.localStorage.setItem(STORAGE_OWNER_KEY, user.email.trim().toLowerCase());
        window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, [user.email]);

  const resetDemoWorkspace = useCallback(() => {
    if (backendConnected) return;
    setReports(DEMO_REPORTS);
    setHistory(DEMO_HISTORY);
    setActiveReportId(DEMO_REPORTS[0].id);
    setUser(DEMO_USER);
    setSettings(DEFAULT_USER_SETTINGS);
    setLastJobMatch(DEMO_INITIAL_JOB_MATCH);
    setLastQuickScan(null);
    applyThemeToDocument(DEFAULT_USER_SETTINGS.theme, DEFAULT_USER_SETTINGS.colorPalette);
    try {
      window.localStorage.removeItem(STORAGE_REPORTS_KEY);
      window.localStorage.removeItem(STORAGE_HISTORY_KEY);
      window.localStorage.removeItem(STORAGE_ACTIVE_ID_KEY);
      window.localStorage.removeItem(STORAGE_SETTINGS_KEY);
      window.localStorage.removeItem(STORAGE_OWNER_KEY);
    } catch {
      // Ignore
    }
  }, [backendConnected]);

  useEffect(() => {
    if (!backendConnected || !isHydrated || !isAuthenticated) return;
    let active = true;

    void resumeService
      .getHistory({ limit: 100 })
      .then(async ({ data }) => {
        if (!active) return;
        const sorted = data.slice().sort(
          (a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
        );
        setHistory(sorted);
        if (sorted.length === 0) {
          setReports([]);
          setActiveReportId("");
          setLastJobMatch(EMPTY_JOB_MATCH);
          return;
        }
        const { data: report } = await analysisService.getReportById(sorted[0].id);
        if (!active) return;
        setReports([report]);
        setActiveReportId(report.id);
        if (report.jobMatchSnapshot) setLastJobMatch(report.jobMatchSnapshot);
      })
      .catch((error: unknown) => {
        if (active) console.error("Could not load the user's resume history:", error);
      });

    return () => {
      active = false;
    };
  }, [backendConnected, isAuthenticated, isHydrated]);

  return (
    <WorkspaceContext.Provider
      value={{
        isHydrated,
        isAuthenticated,
        backendConnected,
        user,
        settings,
        reports,
        activeReport,
        history,
        lastJobMatch,
        lastQuickScan,
        setLastQuickScan,
        setAuthenticatedSession,
        signOutUser,
        setActiveReportById,
        addAnalyzedReport,
        claimScanIntoWorkspace,
        deleteHistoryRecord,
        syncHistoryFromServer,
        setLastJobMatch,
        updateUserProfileState,
        updateSettingsState,
        resetDemoWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside a WorkspaceProvider");
  }
  return ctx;
}
