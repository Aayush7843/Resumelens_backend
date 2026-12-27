"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailVerificationOtp = sendEmailVerificationOtp;
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../config/env");
const ApiError_1 = require("../utils/ApiError");
async function sendEmailVerificationOtp(email, fullName, otp) {
    await sendEmail(email, "Verify your ResumeLens account", `Hello ${fullName},\n\nYour ResumeLens verification code is ${otp}. It expires in 5 minutes and can only be used once.\n\nIf you did not create this account, you can ignore this email.`);
}
async function sendPasswordResetEmail(email, fullName, resetUrl) {
    await sendEmail(email, "Reset your ResumeLens password", `Hello ${fullName},\n\nUse the following link to reset your password. It expires in one hour:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`);
}
async function sendEmail(to, subject, text) {
    if (!env_1.env.SMTP_USER || !env_1.env.SMTP_PASSWORD) {
        throw new ApiError_1.ApiError(503, "EMAIL_NOT_CONFIGURED", "Email delivery is not configured.");
    }
    const transport = nodemailer_1.default.createTransport({
        host: env_1.env.SMTP_HOST,
        port: env_1.env.SMTP_PORT,
        secure: env_1.env.SMTP_SECURE,
        auth: { user: env_1.env.SMTP_USER, pass: env_1.env.SMTP_PASSWORD },
    });
    try {
        await transport.sendMail({
            from: env_1.env.SMTP_FROM || env_1.env.SMTP_USER,
            to,
            subject,
            text,
        });
    }
    catch {
        throw new ApiError_1.ApiError(502, "EMAIL_DELIVERY_FAILED", "Could not send the email. Check SMTP configuration.");
    }
    finally {
        transport.close();
    }
}
//# sourceMappingURL=mail.service.js.map