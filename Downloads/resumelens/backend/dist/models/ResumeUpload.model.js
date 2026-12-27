"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeUpload = void 0;
const mongoose_1 = require("mongoose");
const resumeUploadSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true, maxlength: 255 },
    fileType: { type: String, enum: ["pdf", "docx"], required: true },
    fileSizeBytes: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
    fileData: { type: Buffer, required: true, select: false },
    expiresAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
resumeUploadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
resumeUploadSchema.index({ userId: 1, createdAt: -1 });
exports.ResumeUpload = mongoose_1.models.ResumeUpload ?? (0, mongoose_1.model)("ResumeUpload", resumeUploadSchema);
//# sourceMappingURL=ResumeUpload.model.js.map