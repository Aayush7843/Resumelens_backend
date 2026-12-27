"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordResetToken = void 0;
const mongoose_1 = require("mongoose");
const passwordResetTokenSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.PasswordResetToken = mongoose_1.models.PasswordResetToken ??
    (0, mongoose_1.model)("PasswordResetToken", passwordResetTokenSchema);
//# sourceMappingURL=PasswordResetToken.model.js.map