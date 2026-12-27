import { model, models, Schema } from "mongoose";
import { ResumeAnalysisReport } from "../types/resume.types";

export interface PublicScanRecord {
  tokenHash: string;
  report: ResumeAnalysisReport;
  resumeText: string;
  jobDescription?: string;
  expiresAt: Date;
  createdAt: Date;
}

const publicScanSchema = new Schema<PublicScanRecord>(
  {
    tokenHash: { type: String, required: true, unique: true },
    report: { type: Schema.Types.Mixed, required: true },
    resumeText: { type: String, required: true, select: false },
    jobDescription: { type: String, default: "", select: false, maxlength: 20000 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

publicScanSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PublicScan = models.PublicScan ?? model<PublicScanRecord>("PublicScan", publicScanSchema);
