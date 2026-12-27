import { Types } from "mongoose";
export type ResumeFileFormat = "pdf" | "docx";
export type PriorityLevel = "high" | "medium" | "low";
export type CheckStatus = "pass" | "warning" | "fail";
export interface SkillItem {
    name: string;
    category: "language" | "framework" | "tool" | "database" | "cloud" | "soft";
    proficiencySignal: "strong" | "moderate" | "mentioned";
    occurrences: number;
}
export interface SectionFeedback {
    sectionName: string;
    score: number;
    status: CheckStatus;
    summary: string;
    observations: string[];
    recommendations: string[];
}
export interface JobMatchResult {
    id: string;
    resumeId: string;
    jobTitle: string;
    matchPercentage: number;
    matchedSkills: string[];
    missingSkills: string[];
    partialMatches: string[];
    suggestions: {
        title: string;
        detail: string;
        priority: PriorityLevel;
    }[];
    relevantExperience?: string[];
    analyzedAt: string;
    isDemoData: false;
}
export interface ResumeAnalysisReport {
    id: string;
    fileName: string;
    fileSizeBytes: number;
    fileType: ResumeFileFormat;
    analyzedAt: string;
    targetRole: string;
    isDemoData: false;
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
    missingKeywords: {
        keyword: string;
        category: string;
        importance: PriorityLevel;
        reason: string;
    }[];
    strengths: string[];
    weaknesses: string[];
    recommendations: {
        id: string;
        title: string;
        priority: PriorityLevel;
        section: string;
        description: string;
    }[];
    atsChecks: {
        id: string;
        rule: string;
        status: CheckStatus;
        detail: string;
    }[];
    contactFields: {
        field: "Email" | "Phone" | "LinkedIn" | "GitHub" | "Portfolio" | "Location";
        present: boolean;
        detail: string;
    }[];
    contactAnalysis: SectionFeedback;
    summaryAnalysis: SectionFeedback;
    formattingAnalysis: SectionFeedback;
    experienceAnalysis: SectionFeedback;
    educationAnalysis: SectionFeedback;
    projectAnalysis: SectionFeedback;
    weakVerbs: {
        weakPhrase: string;
        betterVerbs: string[];
        section: string;
        contextNote: string;
    }[];
    missingAchievements: {
        section: string;
        currentObservation: string;
        suggestedMetric: string;
    }[];
    bulletImprovements: {
        id: string;
        section: string;
        issue: string;
        before: string;
        after: string;
        suggestedVerbs: string[];
        category: "impact" | "verbs" | "keywords" | "clarity";
    }[];
    actionVerbsToAdd: string[];
    jobMatchSnapshot?: JobMatchResult;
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
    isDemoData: false;
}
export interface PublicSharePreview {
    id: string;
    status: "valid" | "expired" | "invalid";
    targetRole: string;
    analyzedAt: string;
    expiresAt: string;
    overallScore: number;
    atsScore: number;
    jobMatchScore?: number;
    sectionScores: ResumeAnalysisReport["sectionScores"];
    topStrengths: string[];
    topImprovements: string[];
    highlightedSkills: string[];
    missingKeywords: string[];
    isDemoData: false;
}
export interface StoredAnalysis {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    fileName: string;
    fileType: ResumeFileFormat;
    fileSizeBytes: number;
    targetRole: string;
    resumeText: string;
    overallScore: number;
    atsScore: number;
    sectionScores: unknown;
    contactInformation: unknown;
    technicalSkills: unknown;
    softSkills: unknown;
    missingSkills: unknown;
    experienceAnalysis: unknown;
    educationAnalysis: unknown;
    projectAnalysis: unknown;
    formattingAnalysis: unknown;
    keywordAnalysis: unknown;
    strengths: unknown;
    weaknesses: unknown;
    improvementSuggestions: unknown;
    rewrittenBullets: unknown;
    jobMatchSnapshot?: JobMatchResult;
    report: ResumeAnalysisReport;
    analyzedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
export interface StoredJobMatch {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    resumeId: Types.ObjectId;
    jobTitle: string;
    jobDescription: string;
    result: JobMatchResult;
    analyzedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
