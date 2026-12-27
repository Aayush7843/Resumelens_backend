import { ResumeAnalysisReport } from "../types/resume.types";
export interface PublicScanRecord {
    tokenHash: string;
    report: ResumeAnalysisReport;
    resumeText: string;
    jobDescription?: string;
    expiresAt: Date;
    createdAt: Date;
}
export declare const PublicScan: import("mongoose").Model<any, {}, {}, {}, any, any, any>;
