import { model, models, Schema } from "mongoose";
import { StoredAnalysis } from "../types/resume.types";

const resumeAnalysisSchema = new Schema<StoredAnalysis>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fileName: { type: String, required: true, maxlength: 255 },
    fileType: { type: String, enum: ["pdf", "docx"], required: true },
    fileSizeBytes: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
    targetRole: { type: String, required: true, maxlength: 120 },
    resumeText: { type: String, required: true, select: false },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    atsScore: { type: Number, required: true, min: 0, max: 100 },
    sectionScores: { type: Schema.Types.Mixed, required: true },
    contactInformation: { type: Schema.Types.Mixed, required: true },
    technicalSkills: { type: Schema.Types.Mixed, required: true },
    softSkills: { type: Schema.Types.Mixed, required: true },
    missingSkills: { type: Schema.Types.Mixed, required: true },
    experienceAnalysis: { type: Schema.Types.Mixed, required: true },
    educationAnalysis: { type: Schema.Types.Mixed, required: true },
    projectAnalysis: { type: Schema.Types.Mixed, required: true },
    formattingAnalysis: { type: Schema.Types.Mixed, required: true },
    keywordAnalysis: { type: Schema.Types.Mixed, required: true },
    strengths: { type: Schema.Types.Mixed, required: true },
    weaknesses: { type: Schema.Types.Mixed, required: true },
    improvementSuggestions: { type: Schema.Types.Mixed, required: true },
    rewrittenBullets: { type: Schema.Types.Mixed, required: true },
    jobMatchSnapshot: { type: Schema.Types.Mixed },
    report: { type: Schema.Types.Mixed, required: true },
    analyzedAt: { type: Date, required: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

resumeAnalysisSchema.index({ userId: 1, analyzedAt: -1 });

export const ResumeAnalysis =
  models.ResumeAnalysis ?? model<StoredAnalysis>("ResumeAnalysis", resumeAnalysisSchema);
