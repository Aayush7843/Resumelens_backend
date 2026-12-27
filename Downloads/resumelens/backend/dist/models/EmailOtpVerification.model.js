"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailOtpVerification = void 0;
const mongoose_1 = require("mongoose");
const emailOtpVerificationSchema = new mongoose_1.Schema({
    email: { type: String, required: true, trim: true, lowercase: true },
    hashedOtp: { type: String, required: true, select: false },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    passwordHash: { type: String, required: true, select: false },
    targetRole: { type: String, required: true, trim: true, maxlength: 120 },
    attempts: { type: Number, required: true, default: 0, min: 0, max: 5 },
    expiresAt: { type: Date, required: true },
    verifiedAt: { type: Date, default: null },
    lastSentAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
emailOtpVerificationSchema.index({ email: 1 }, { unique: true });
emailOtpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.EmailOtpVerification = mongoose_1.models.EmailOtpVerification ??
    (0, mongoose_1.model)("EmailOtpVerification", emailOtpVerificationSchema);
//# sourceMappingURL=EmailOtpVerification.model.js.map