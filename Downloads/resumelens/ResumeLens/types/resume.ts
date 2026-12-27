export type ResumeFileFormat = "pdf" | "docx";

export type CheckStatus = "pass" | "warning" | "fail";

export type PriorityLevel = "high" | "medium" | "low";

export interface SkillItem {
  name: string;
  category: "language" | "framework" | "tool" | "database" | "cloud" | "soft";
  proficiencySignal: "strong" | "moderate" | "mentioned";
  occurrences: number;
}

export interface MissingKeywordItem {
  keyword: string;
  category: string;
  importance: PriorityLevel;
  reason: string;
}

export interface AtsCheckItem {
  id: string;
  rule: string;
  status: CheckStatus;
  detail: string;
}

export interface SectionFeedback {
  sectionName: string;
  score: number;
  status: CheckStatus;
  summary: string;
  observations: string[];
  recommendations: string[];
}

export interface ContactFieldCheck {
  field: "Email" | "Phone" | "LinkedIn" | "GitHub" | "Portfolio" | "Location";
  present: boolean;
  detail: string;
}

export interface WeakVerbObservation {
  weakPhrase: string;
  betterVerbs: string[];
  section: string;
  contextNote: string;
}

export interface MissingAchievementItem {
  section: string;
  currentObservation: string;
  suggestedMetric: string;
}

export interface BulletImprovement {
  id: string;
  section: string;
  issue: string;
  before: string;
  after: string;
  suggestedVerbs: string[];
  category: "impact" | "verbs" | "keywords" | "clarity";
}

export interface ResumeAnalysisReport {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: ResumeFileFormat;
  analyzedAt: string;
  targetRole: string;
  isDemoData: boolean;
  overallScore: number;
  atsScore: number;
  sectionScores: {
    formatting: number;
    skills: number;
    experience: number;
    education: number;
    projects: number;
  };
  technicalSkills: SkillItem[];
  softSkills: SkillItem[];
  missingSkills: string[];
  missingKeywords: MissingKeywordItem[];
  strengths: string[];
  weaknesses: string[];
  recommendations: {
    id: string;
    title: string;
    priority: PriorityLevel;
    section: string;
    description: string;
  }[];
  atsChecks: AtsCheckItem[];
  contactFields: ContactFieldCheck[];
  contactAnalysis: SectionFeedback;
  summaryAnalysis: SectionFeedback;
  formattingAnalysis: SectionFeedback;
  experienceAnalysis: SectionFeedback;
  educationAnalysis: SectionFeedback;
  projectAnalysis: SectionFeedback;
  weakVerbs: WeakVerbObservation[];
  missingAchievements: MissingAchievementItem[];
  bulletImprovements: BulletImprovement[];
  actionVerbsToAdd: string[];
  jobMatchSnapshot?: JobMatchResult;
  rawTextPreview?: string;
}

export interface QuickReport {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: ResumeFileFormat;
  targetRole: string;
  analyzedAt: string;
  overallScore: number;
  atsScore: number;
  jobMatchScore?: number;
  matchedJobKeywords?: string[];
  missingJobKeywords?: string[];
  topIssues: {
    title: string;
    priority: PriorityLevel;
    section: string;
    detail: string;
  }[];
  missingKeywords: string[];
  weakActionVerbs: string[];
  formattingIssues: string[];
  missingAchievements: string[];
  generalSuggestions: string[];
  fullReportDraft: ResumeAnalysisReport;
  isDemoData: boolean;
}

export interface AnalysisHistoryItem {
  id: string;
  fileName: string;
  fileType: ResumeFileFormat;
  targetRole: string;
  analyzedAt: string;
  overallScore: number;
  atsScore: number;
  lastJobMatchScore?: number;
  lastMatchedJobTitle?: string;
  isDemoData: boolean;
}

export interface JobMatchRequest {
  resumeId: string;
  jobTitle: string;
  jobDescription: string;
}

export interface JobMatchResult {
  id: string;
  resumeId: string;
  jobTitle: string;
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  partialMatches: string[];
  relevantExperience?: string[];
  suggestions: {
    title: string;
    detail: string;
    priority: PriorityLevel;
  }[];
  analyzedAt: string;
  isDemoData: boolean;
}

export interface UploadResumeResponse {
  resumeId: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: ResumeFileFormat;
  uploadedAt: string;
  isDemoData: boolean;
}

export type SharePreviewStatus = "valid" | "expired" | "invalid";

export interface ShareLink {
  id: string;
  reportId: string;
  url: string;
  createdAt: string;
  expiresAt: string;
  revokeToken?: string;
  isDemoData: boolean;
}

export interface PublicSharePreview {
  id: string;
  status: SharePreviewStatus;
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
  isDemoData: boolean;
}
