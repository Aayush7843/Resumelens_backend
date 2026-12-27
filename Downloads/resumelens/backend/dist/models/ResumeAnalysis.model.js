"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeAnalysis = void 0;
const mongoose_1 = require("mongoose");
const resumeAnalysisSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fileName: { type: String, required: true, maxlength: 255 },
    fileType: { type: String, enum: ["pdf", "docx"], required: true },
    fileSizeBytes: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
    targetRole: { type: String, required: true, maxlength: 120 },
    resumeText: { type: String, required: true, select: false },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    atsScore: { type: Number, required: true, min: 0, max: 100 },
    sectionScores: { type: mongoose_1.Schema.Types.Mixed, required: true },
    contactInformation: { type: mongoose_1.Schema.Types.Mixed, required: true },
    technicalSkills: { type: mongoose_1.Schema.Types.Mixed, required: true },
    softSkills: { type: mongoose_1.Schema.Types.Mixed, required: true },
    missingSkills: { type: mongoose_1.Schema.Types.Mixed, required: true },
    experienceAnalysis: { type: mongoose_1.Schema.Types.Mixed, required: true },
    educationAnalysis: { type: mongoose_1.Schema.Types.Mixed, required: true },
    projectAnalysis: { type: mongoose_1.Schema.Types.Mixed, required: true },
    formattingAnalysis: { type: mongoose_1.Schema.Types.Mixed, required: true },
    keywordAnalysis: { type: mongoose_1.Schema.Types.Mixed, required: true },
    strengths: { type: mongoose_1.Schema.Types.Mixed, required: true },
    weaknesses: { type: mongoose_1.Schema.Types.Mixed, required: true },
    improvementSuggestions: { type: mongoose_1.Schema.Types.Mixed, required: true },
    rewrittenBullets: { type: mongoose_1.Schema.Types.Mixed, required: true },
    jobMatchSnapshot: { type: mongoose_1.Schema.Types.Mixed },
    report: { type: mongoose_1.Schema.Types.Mixed, required: true },
    analyzedAt: { type: Date, required: true, index: true },
}, { timestamps: true, versionKey: false });
resumeAnalysisSchema.index({ userId: 1, analyzedAt: -1 });
exports.ResumeAnalysis = mongoose_1.models.ResumeAnalysis ?? (0, mongoose_1.model)("ResumeAnalysis", resumeAnalysisSchema);
//# sourceMappingURL=ResumeAnalysis.model.js.map