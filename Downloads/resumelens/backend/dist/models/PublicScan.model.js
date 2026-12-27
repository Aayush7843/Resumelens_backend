"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicScan = void 0;
const mongoose_1 = require("mongoose");
const publicScanSchema = new mongoose_1.Schema({
    tokenHash: { type: String, required: true, unique: true },
    report: { type: mongoose_1.Schema.Types.Mixed, required: true },
    resumeText: { type: String, required: true, select: false },
    jobDescription: { type: String, default: "", select: false, maxlength: 20000 },
    expiresAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
publicScanSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.PublicScan = mongoose_1.models.PublicScan ?? (0, mongoose_1.model)("PublicScan", publicScanSchema);
//# sourceMappingURL=PublicScan.model.js.map