import { Types } from "mongoose";
import { AnalysisHistoryItem, ResumeAnalysisReport, ResumeFileFormat } from "../types/resume.types";
interface UploadedFile {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
}
export declare function saveUploadedResume(userId: Types.ObjectId, file: UploadedFile): Promise<{
    resumeId: string;
    fileName: string;
    fileSizeBytes: number;
    fileType: ResumeFileFormat;
    uploadedAt: string;
    isDemoData: false;
}>;
export declare function analyzeUploadedResume(userId: Types.ObjectId, input: {
    resumeId: string;
    targetRole: string;
    jobDescription?: string;
}): Promise<ResumeAnalysisReport>;
export declare function createQuickScan(file: UploadedFile, targetRole: string, jobDescription?: string): Promise<{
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
        priority: "high" | "medium" | "low";
        section: string;
        detail: string;
    }[];
    missingKeywords: string[];
    weakActionVerbs: string[];
    formattingIssues: string[];
    missingAchievements: string[];
    generalSuggestions: string[];
    fullReportDraft: ResumeAnalysisReport;
    isDemoData: false;
}>;
export declare function claimQuickScan(userId: Types.ObjectId, publicScanId: string): Promise<ResumeAnalysisReport>;
export declare function getResumeHistory(userId: Types.ObjectId, options: {
    search?: string;
    fileType?: ResumeFileFormat;
    sort?: "date" | "score";
    order?: "asc" | "desc";
    page: number;
    limit: number;
}): Promise<{
    items: AnalysisHistoryItem[];
    total: number;
}>;
export declare function getResumeReport(userId: Types.ObjectId, id: string): Promise<ResumeAnalysisReport>;
export declare function deleteResumeReport(userId: Types.ObjectId, id: string): Promise<void>;
export declare function extractResumeText(fileBuffer: Buffer, fileType: ResumeFileFormat): Promise<string>;
export {};
