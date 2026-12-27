"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.toPublicUser = toPublicUser;
exports.registerUser = registerUser;
exports.verifyRegistrationOtp = verifyRegistrationOtp;
exports.resendRegistrationOtp = resendRegistrationOtp;
exports.loginUser = loginUser;
exports.getUserProfile = getUserProfile;
exports.updateUserProfile = updateUserProfile;
exports.updatePassword = updatePassword;
exports.deleteUserAccount = deleteUserAccount;
exports.requestPasswordReset = requestPasswordReset;
exports.resetUserPassword = resetUserPassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const node_crypto_1 = require("node:crypto");
const EmailOtpVerification_model_1 = require("../models/EmailOtpVerification.model");
const User_model_1 = require("../models/User.model");
const PasswordResetToken_model_1 = require("../models/PasswordResetToken.model");
const ApiError_1 = require("../utils/ApiError");
const jwt_1 = require("../utils/jwt");
const mail_service_1 = require("./mail.service");
const env_1 = require("../config/env");
const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
function toPublicUser(user) {
    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        location: user.location,
        bio: user.bio,
        profileImage: user.profileImage,
        targetRole: user.targetRole,
        experienceLevel: user.experienceLevel,
        institutionOrCompany: user.institutionOrCompany,
        skills: user.skills,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
    };
}
async function registerUser(input) {
    const email = input.email.trim().toLowerCase();
    if (await User_model_1.User.exists({ email })) {
        throw new ApiError_1.ApiError(409, "EMAIL_IN_USE", "An account with this email already exists.");
    }
    const now = new Date();
    await EmailOtpVerification_model_1.EmailOtpVerification.deleteOne({ email, expiresAt: { $lte: now } });
    const existingChallenge = await EmailOtpVerification_model_1.EmailOtpVerification.findOne({
        email,
        expiresAt: { $gt: now },
        verifiedAt: null,
    });
    if (existingChallenge) {
        const elapsed = now.getTime() - existingChallenge.lastSentAt.getTime();
        return {
            email,
            verificationRequired: true,
            resendAfterSeconds: Math.max(0, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000)),
            alreadyPending: true,
        };
    }
    const passwordHash = await bcryptjs_1.default.hash(input.password, 12);
    const otp = (0, node_crypto_1.randomInt)(0, 1_000_000).toString().padStart(6, "0");
    let challenge;
    try {
        challenge = await EmailOtpVerification_model_1.EmailOtpVerification.create({
            email,
            hashedOtp: hashEmailOtp(email, otp),
            fullName: input.fullName,
            passwordHash,
            targetRole: input.targetRole || "Software Engineer",
            attempts: 0,
            expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
            verifiedAt: null,
            lastSentAt: now,
        });
    }
    catch (error) {
        if (!isDuplicateKeyError(error))
            throw error;
        const pending = await EmailOtpVerification_model_1.EmailOtpVerification.findOne({
            email,
            expiresAt: { $gt: now },
            verifiedAt: null,
        });
        if (!pending)
            throw error;
        const elapsed = now.getTime() - pending.lastSentAt.getTime();
        return {
            email,
            verificationRequired: true,
            resendAfterSeconds: Math.max(0, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000)),
            alreadyPending: true,
        };
    }
    try {
        await (0, mail_service_1.sendEmailVerificationOtp)(email, input.fullName, otp);
    }
    catch (error) {
        await EmailOtpVerification_model_1.EmailOtpVerification.deleteOne({ _id: challenge._id });
        throw error;
    }
    return {
        email,
        verificationRequired: true,
        resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
    };
}
async function verifyRegistrationOtp(input) {
    const email = input.email.trim().toLowerCase();
    const now = new Date();
    const challenge = await EmailOtpVerification_model_1.EmailOtpVerification.findOne({ email, verifiedAt: null })
        .select("+hashedOtp +passwordHash");
    if (!challenge || challenge.expiresAt.getTime() <= now.getTime()) {
        if (challenge)
            await EmailOtpVerification_model_1.EmailOtpVerification.deleteOne({ _id: challenge._id });
        throw new ApiError_1.ApiError(400, "OTP_EXPIRED_OR_INVALID", "This verification code is invalid or expired.");
    }
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
        throw new ApiError_1.ApiError(429, "OTP_ATTEMPTS_EXCEEDED", "Too many incorrect codes. Request a new code.");
    }
    if (!matchesOtpHash(challenge.hashedOtp, hashEmailOtp(email, input.otp))) {
        const updated = await EmailOtpVerification_model_1.EmailOtpVerification.findOneAndUpdate({
            _id: challenge._id,
            attempts: challenge.attempts,
            verifiedAt: null,
            expiresAt: { $gt: now },
        }, { $inc: { attempts: 1 } }, { new: true });
        if (!updated) {
            throw new ApiError_1.ApiError(400, "OTP_EXPIRED_OR_INVALID", "This verification code is invalid or expired.");
        }
        if (updated.attempts >= OTP_MAX_ATTEMPTS) {
            throw new ApiError_1.ApiError(429, "OTP_ATTEMPTS_EXCEEDED", "Too many incorrect codes. Request a new code.");
        }
        throw new ApiError_1.ApiError(400, "OTP_INCORRECT", "The verification code is incorrect.");
    }
    const claimedChallenge = await EmailOtpVerification_model_1.EmailOtpVerification.findOneAndUpdate({
        _id: challenge._id,
        attempts: challenge.attempts,
        verifiedAt: null,
        expiresAt: { $gt: now },
    }, { $set: { verifiedAt: now } }, { new: true }).select("+passwordHash");
    if (!claimedChallenge) {
        throw new ApiError_1.ApiError(400, "OTP_EXPIRED_OR_INVALID", "This verification code is invalid or expired.");
    }
    try {
        const user = await User_model_1.User.create({
            fullName: claimedChallenge.fullName,
            email,
            passwordHash: claimedChallenge.passwordHash,
            emailVerified: true,
            targetRole: claimedChallenge.targetRole,
        });
        return createSession(user, true);
    }
    catch (error) {
        if (isDuplicateKeyError(error)) {
            throw new ApiError_1.ApiError(409, "EMAIL_IN_USE", "An account with this email already exists.");
        }
        await EmailOtpVerification_model_1.EmailOtpVerification.updateOne({ _id: claimedChallenge._id, verifiedAt: now }, { $set: { verifiedAt: null } });
        throw error;
    }
}
async function resendRegistrationOtp(emailAddress) {
    const email = emailAddress.trim().toLowerCase();
    const now = new Date();
    const challenge = await EmailOtpVerification_model_1.EmailOtpVerification.findOne({
        email,
        expiresAt: { $gt: now },
        verifiedAt: null,
    }).select("+passwordHash");
    if (!challenge) {
        throw new ApiError_1.ApiError(404, "OTP_REQUEST_NOT_FOUND", "No active verification request was found.");
    }
    const elapsed = now.getTime() - challenge.lastSentAt.getTime();
    if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        throw new ApiError_1.ApiError(429, "OTP_RESEND_COOLDOWN", "Please wait before requesting another verification code.", { retryAfterSeconds: [String(Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000))] });
    }
    const otp = (0, node_crypto_1.randomInt)(0, 1_000_000).toString().padStart(6, "0");
    const updatedChallenge = await EmailOtpVerification_model_1.EmailOtpVerification.findOneAndUpdate({
        _id: challenge._id,
        lastSentAt: challenge.lastSentAt,
        verifiedAt: null,
        expiresAt: { $gt: now },
    }, {
        $set: {
            hashedOtp: hashEmailOtp(email, otp),
            attempts: 0,
            expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
            lastSentAt: now,
        },
    }, { new: true });
    if (!updatedChallenge) {
        throw new ApiError_1.ApiError(429, "OTP_RESEND_COOLDOWN", "Please wait before requesting another verification code.");
    }
    try {
        await (0, mail_service_1.sendEmailVerificationOtp)(email, challenge.fullName, otp);
    }
    catch (error) {
        await EmailOtpVerification_model_1.EmailOtpVerification.deleteOne({ _id: updatedChallenge._id, lastSentAt: now });
        throw error;
    }
    return {
        email,
        resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
    };
}
async function loginUser(input) {
    const user = await User_model_1.User.findOne({ email: input.email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcryptjs_1.default.compare(input.password, user.passwordHash))) {
        throw new ApiError_1.ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
    }
    if (user.emailVerified === false) {
        throw new ApiError_1.ApiError(403, "EMAIL_NOT_VERIFIED", "Verify your email before signing in.");
    }
    return createSession(user, input.rememberMe ?? true);
}
async function getUserProfile(userId) {
    const user = await User_model_1.User.findById(userId);
    if (!user)
        throw new ApiError_1.ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
    return toPublicUser(user);
}
async function updateUserProfile(userId, update) {
    const normalized = { ...update };
    if (typeof normalized.email === "string") {
        normalized.email = normalized.email.trim().toLowerCase();
    }
    const user = await User_model_1.User.findByIdAndUpdate(userId, { $set: normalized }, {
        new: true,
        runValidators: true,
    });
    if (!user)
        throw new ApiError_1.ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
    return toPublicUser(user);
}
async function updatePassword(userId, currentPassword, newPassword) {
    const user = await User_model_1.User.findById(userId).select("+passwordHash");
    if (!user)
        throw new ApiError_1.ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
    if (!(await bcryptjs_1.default.compare(currentPassword, user.passwordHash))) {
        throw new ApiError_1.ApiError(401, "INVALID_PASSWORD", "Current password is incorrect.");
    }
    user.passwordHash = await bcryptjs_1.default.hash(newPassword, 12);
    await user.save();
}
async function deleteUserAccount(userId) {
    if (!(await User_model_1.User.exists({ _id: userId }))) {
        throw new ApiError_1.ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
    }
    const { ResumeAnalysis } = await import("../models/ResumeAnalysis.model.js");
    const { JobMatch } = await import("../models/JobMatch.model.js");
    const { ShareLink } = await import("../models/ShareLink.model.js");
    const { ResumeUpload } = await import("../models/ResumeUpload.model.js");
    await Promise.all([
        ResumeAnalysis.deleteMany({ userId }),
        JobMatch.deleteMany({ userId }),
        ShareLink.deleteMany({ userId }),
        ResumeUpload.deleteMany({ userId }),
        PasswordResetToken_model_1.PasswordResetToken.deleteMany({ userId }),
    ]);
    const deleted = await User_model_1.User.deleteOne({ _id: userId });
    if (deleted.deletedCount !== 1) {
        throw new ApiError_1.ApiError(409, "ACCOUNT_DELETE_CONFLICT", "The account changed before deletion completed.");
    }
}
async function requestPasswordReset(emailAddress) {
    if (!env_1.env.SMTP_HOST || !env_1.env.SMTP_USER || !env_1.env.SMTP_PASSWORD) {
        throw new ApiError_1.ApiError(503, "EMAIL_NOT_CONFIGURED", "Password recovery email is not configured.");
    }
    const user = await User_model_1.User.findOne({ email: emailAddress.trim().toLowerCase() });
    if (!user)
        return { sent: true };
    const rawToken = (0, node_crypto_1.randomBytes)(32).toString("base64url");
    const tokenHash = (0, node_crypto_1.createHash)("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await PasswordResetToken_model_1.PasswordResetToken.deleteMany({ userId: user._id });
    await PasswordResetToken_model_1.PasswordResetToken.create({ userId: user._id, tokenHash, expiresAt });
    const resetUrl = new URL(env_1.env.PASSWORD_RESET_URL);
    resetUrl.searchParams.set("token", rawToken);
    try {
        await (0, mail_service_1.sendPasswordResetEmail)(user.email, user.fullName, resetUrl.toString());
    }
    catch (error) {
        await PasswordResetToken_model_1.PasswordResetToken.deleteOne({ tokenHash });
        throw error;
    }
    return { sent: true };
}
async function resetUserPassword(token, password) {
    const tokenHash = (0, node_crypto_1.createHash)("sha256").update(token).digest("hex");
    const record = await PasswordResetToken_model_1.PasswordResetToken.findOne({ tokenHash, expiresAt: { $gt: new Date() } });
    if (!record) {
        throw new ApiError_1.ApiError(400, "INVALID_RESET_TOKEN", "This password reset token is invalid or expired.");
    }
    const passwordHash = await bcryptjs_1.default.hash(password, 12);
    await User_model_1.User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
    await PasswordResetToken_model_1.PasswordResetToken.deleteMany({ userId: record.userId });
}
function createSession(user, rememberMe) {
    return {
        user: toPublicUser(user),
        token: (0, jwt_1.signAccessToken)({ sub: user._id.toString(), email: user.email }, rememberMe),
        isDemoSession: false,
    };
}
function hashEmailOtp(email, otp) {
    return (0, node_crypto_1.createHmac)("sha256", env_1.env.JWT_SECRET).update(`${email}:${otp}`).digest("hex");
}
function matchesOtpHash(storedHash, candidateHash) {
    const stored = Buffer.from(storedHash, "hex");
    const candidate = Buffer.from(candidateHash, "hex");
    return stored.length === candidate.length && (0, node_crypto_1.timingSafeEqual)(stored, candidate);
}
function isDuplicateKeyError(error) {
    return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
//# sourceMappingURL=auth.service.js.map