import { ResumeAnalysisReport, ResumeFileFormat } from "../types/resume.types";
export declare function analyzeResumeText(resumeText: string, targetRole: string, file: {
    id: string;
    fileName: string;
    fileSizeBytes: number;
    fileType: ResumeFileFormat;
}, jobDescription?: string): Promise<ResumeAnalysisReport>;
export declare function analyzeJobMatchWithAi(resumeText: string, jobTitle: string, jobDescription: string): Promise<{
    matchPercentage: number;
    matchedSkills: string[];
    missingSkills: string[];
    partialMatches: string[];
    suggestions: {
        title: string;
        detail: string;
        priority: "high" | "medium" | "low";
    }[];
    relevantExperience: string[];
}>;
export declare function newReportId(): string;
