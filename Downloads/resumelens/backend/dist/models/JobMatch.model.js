"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobMatch = void 0;
const mongoose_1 = require("mongoose");
const jobMatchSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    resumeId: { type: mongoose_1.Schema.Types.ObjectId, ref: "ResumeAnalysis", required: true },
    jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
    jobDescription: { type: String, required: true, select: false, maxlength: 20000 },
    result: { type: mongoose_1.Schema.Types.Mixed, required: true },
    analyzedAt: { type: Date, required: true },
}, { timestamps: true, versionKey: false });
jobMatchSchema.index({ userId: 1, analyzedAt: -1 });
jobMatchSchema.index({ resumeId: 1, userId: 1 });
exports.JobMatch = mongoose_1.models.JobMatch ?? (0, mongoose_1.model)("JobMatch", jobMatchSchema);
//# sourceMappingURL=JobMatch.model.js.map