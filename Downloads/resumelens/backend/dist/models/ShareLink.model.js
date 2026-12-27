"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShareLink = void 0;
const mongoose_1 = require("mongoose");
const shareLinkSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User" },
    reportId: { type: mongoose_1.Schema.Types.ObjectId, ref: "ResumeAnalysis" },
    sourceScanTokenHash: { type: String },
    tokenHash: { type: String, required: true, unique: true },
    revokeTokenHash: { type: String, required: true },
    preview: { type: mongoose_1.Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
shareLinkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
shareLinkSchema.index({ userId: 1, createdAt: -1 });
shareLinkSchema.index({ sourceScanTokenHash: 1 });
exports.ShareLink = mongoose_1.models.ShareLink ?? (0, mongoose_1.model)("ShareLink", shareLinkSchema);
//# sourceMappingURL=ShareLink.model.js.map