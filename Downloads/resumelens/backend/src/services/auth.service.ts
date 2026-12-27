import bcrypt from "bcryptjs";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { Types } from "mongoose";
import { EmailOtpVerification } from "../models/EmailOtpVerification.model";
import { User } from "../models/User.model";
import { PasswordResetToken } from "../models/PasswordResetToken.model";
import { PublicUserProfile, UserRecord } from "../types/user.types";
import { ApiError } from "../utils/ApiError";
import { signAccessToken } from "../utils/jwt";
import { sendEmailVerificationOtp, sendPasswordResetEmail } from "./mail.service";
import { env } from "../config/env";

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

export interface AuthSession {
  user: PublicUserProfile;
  token: string;
  isDemoSession: false;
}

export interface PendingEmailVerification {
  email: string;
  verificationRequired: true;
  resendAfterSeconds: number;
  alreadyPending?: boolean;
}

export function toPublicUser(user: UserRecord): PublicUserProfile {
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

export async function registerUser(input: {
  fullName: string;
  email: string;
  password: string;
  targetRole?: string;
}): Promise<PendingEmailVerification> {
  const email = input.email.trim().toLowerCase();
  if (await User.exists({ email })) {
    throw new ApiError(409, "EMAIL_IN_USE", "An account with this email already exists.");
  }

  const now = new Date();
  await EmailOtpVerification.deleteOne({ email, expiresAt: { $lte: now } });
  const existingChallenge = await EmailOtpVerification.findOne({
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

  const passwordHash = await bcrypt.hash(input.password, 12);
  const otp = randomInt(0, 1_000_000).toString().padStart(6, "0");
  let challenge;
  try {
    challenge = await EmailOtpVerification.create({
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
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    const pending = await EmailOtpVerification.findOne({
      email,
      expiresAt: { $gt: now },
      verifiedAt: null,
    });
    if (!pending) throw error;
    const elapsed = now.getTime() - pending.lastSentAt.getTime();
    return {
      email,
      verificationRequired: true,
      resendAfterSeconds: Math.max(0, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000)),
      alreadyPending: true,
    };
  }

  try {
    await sendEmailVerificationOtp(email, input.fullName, otp);
  } catch (error) {
    await EmailOtpVerification.deleteOne({ _id: challenge._id });
    throw error;
  }

  return {
    email,
    verificationRequired: true,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
  };
}

export async function verifyRegistrationOtp(input: {
  email: string;
  otp: string;
}): Promise<AuthSession> {
  const email = input.email.trim().toLowerCase();
  const now = new Date();
  const challenge = await EmailOtpVerification.findOne({ email, verifiedAt: null })
    .select("+hashedOtp +passwordHash");

  if (!challenge || challenge.expiresAt.getTime() <= now.getTime()) {
    if (challenge) await EmailOtpVerification.deleteOne({ _id: challenge._id });
    throw new ApiError(400, "OTP_EXPIRED_OR_INVALID", "This verification code is invalid or expired.");
  }
  if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
    throw new ApiError(429, "OTP_ATTEMPTS_EXCEEDED", "Too many incorrect codes. Request a new code.");
  }

  if (!matchesOtpHash(challenge.hashedOtp, hashEmailOtp(email, input.otp))) {
    const updated = await EmailOtpVerification.findOneAndUpdate(
      {
        _id: challenge._id,
        attempts: challenge.attempts,
        verifiedAt: null,
        expiresAt: { $gt: now },
      },
      { $inc: { attempts: 1 } },
      { new: true }
    );
    if (!updated) {
      throw new ApiError(400, "OTP_EXPIRED_OR_INVALID", "This verification code is invalid or expired.");
    }
    if (updated.attempts >= OTP_MAX_ATTEMPTS) {
      throw new ApiError(429, "OTP_ATTEMPTS_EXCEEDED", "Too many incorrect codes. Request a new code.");
    }
    throw new ApiError(400, "OTP_INCORRECT", "The verification code is incorrect.");
  }

  const claimedChallenge = await EmailOtpVerification.findOneAndUpdate(
    {
      _id: challenge._id,
      attempts: challenge.attempts,
      verifiedAt: null,
      expiresAt: { $gt: now },
    },
    { $set: { verifiedAt: now } },
    { new: true }
  ).select("+passwordHash");

  if (!claimedChallenge) {
    throw new ApiError(400, "OTP_EXPIRED_OR_INVALID", "This verification code is invalid or expired.");
  }

  try {
    const user = await User.create({
      fullName: claimedChallenge.fullName,
      email,
      passwordHash: claimedChallenge.passwordHash,
      emailVerified: true,
      targetRole: claimedChallenge.targetRole,
    });
    return createSession(user, true);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "EMAIL_IN_USE", "An account with this email already exists.");
    }
    await EmailOtpVerification.updateOne(
      { _id: claimedChallenge._id, verifiedAt: now },
      { $set: { verifiedAt: null } }
    );
    throw error;
  }
}

export async function resendRegistrationOtp(emailAddress: string): Promise<{
  email: string;
  resendAfterSeconds: number;
}> {
  const email = emailAddress.trim().toLowerCase();
  const now = new Date();
  const challenge = await EmailOtpVerification.findOne({
    email,
    expiresAt: { $gt: now },
    verifiedAt: null,
  }).select("+passwordHash");

  if (!challenge) {
    throw new ApiError(404, "OTP_REQUEST_NOT_FOUND", "No active verification request was found.");
  }

  const elapsed = now.getTime() - challenge.lastSentAt.getTime();
  if (elapsed < OTP_RESEND_COOLDOWN_MS) {
    throw new ApiError(
      429,
      "OTP_RESEND_COOLDOWN",
      "Please wait before requesting another verification code.",
      { retryAfterSeconds: [String(Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000))] }
    );
  }

  const otp = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const updatedChallenge = await EmailOtpVerification.findOneAndUpdate(
    {
      _id: challenge._id,
      lastSentAt: challenge.lastSentAt,
      verifiedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        hashedOtp: hashEmailOtp(email, otp),
        attempts: 0,
        expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
        lastSentAt: now,
      },
    },
    { new: true }
  );
  if (!updatedChallenge) {
    throw new ApiError(429, "OTP_RESEND_COOLDOWN", "Please wait before requesting another verification code.");
  }

  try {
    await sendEmailVerificationOtp(email, challenge.fullName, otp);
  } catch (error) {
    await EmailOtpVerification.deleteOne({ _id: updatedChallenge._id, lastSentAt: now });
    throw error;
  }

  return {
    email,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
  };
}

export async function loginUser(
  input: { email: string; password: string; rememberMe?: boolean }
): Promise<AuthSession> {
  const user = await User.findOne({ email: input.email.trim().toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }
  if (user.emailVerified === false) {
    throw new ApiError(403, "EMAIL_NOT_VERIFIED", "Verify your email before signing in.");
  }
  return createSession(user, input.rememberMe ?? true);
}

export async function getUserProfile(userId: Types.ObjectId): Promise<PublicUserProfile> {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
  return toPublicUser(user);
}

export async function updateUserProfile(
  userId: Types.ObjectId,
  update: Partial<Pick<UserRecord, "fullName" | "email" | "phone" | "location" | "bio" | "profileImage" | "targetRole" | "experienceLevel" | "institutionOrCompany" | "skills">>
): Promise<PublicUserProfile> {
  const normalized = { ...update };
  if (typeof normalized.email === "string") {
    normalized.email = normalized.email.trim().toLowerCase();
  }
  const user = await User.findByIdAndUpdate(userId, { $set: normalized }, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
  return toPublicUser(user);
}

export async function updatePassword(
  userId: Types.ObjectId,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user) throw new ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(401, "INVALID_PASSWORD", "Current password is incorrect.");
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
}

export async function deleteUserAccount(userId: Types.ObjectId): Promise<void> {
  if (!(await User.exists({ _id: userId }))) {
    throw new ApiError(404, "USER_NOT_FOUND", "This account no longer exists.");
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
    PasswordResetToken.deleteMany({ userId }),
  ]);
  const deleted = await User.deleteOne({ _id: userId });
  if (deleted.deletedCount !== 1) {
    throw new ApiError(409, "ACCOUNT_DELETE_CONFLICT", "The account changed before deletion completed.");
  }
}

export async function requestPasswordReset(emailAddress: string): Promise<{ sent: true }> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD) {
    throw new ApiError(503, "EMAIL_NOT_CONFIGURED", "Password recovery email is not configured.");
  }

  const user = await User.findOne({ email: emailAddress.trim().toLowerCase() });
  if (!user) return { sent: true };

  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await PasswordResetToken.deleteMany({ userId: user._id });
  await PasswordResetToken.create({ userId: user._id, tokenHash, expiresAt });

  const resetUrl = new URL(env.PASSWORD_RESET_URL);
  resetUrl.searchParams.set("token", rawToken);
  try {
    await sendPasswordResetEmail(user.email, user.fullName, resetUrl.toString());
  } catch (error) {
    await PasswordResetToken.deleteOne({ tokenHash });
    throw error;
  }
  return { sent: true };
}

export async function resetUserPassword(token: string, password: string): Promise<void> {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const record = await PasswordResetToken.findOne({ tokenHash, expiresAt: { $gt: new Date() } });
  if (!record) {
    throw new ApiError(400, "INVALID_RESET_TOKEN", "This password reset token is invalid or expired.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
  await PasswordResetToken.deleteMany({ userId: record.userId });
}

function createSession(user: UserRecord, rememberMe: boolean): AuthSession {
  return {
    user: toPublicUser(user),
    token: signAccessToken({ sub: user._id.toString(), email: user.email }, rememberMe),
    isDemoSession: false,
  };
}

function hashEmailOtp(email: string, otp: string): string {
  return createHmac("sha256", env.JWT_SECRET).update(`${email}:${otp}`).digest("hex");
}

function matchesOtpHash(storedHash: string, candidateHash: string): boolean {
  const stored = Buffer.from(storedHash, "hex");
  const candidate = Buffer.from(candidateHash, "hex");
  return stored.length === candidate.length && timingSafeEqual(stored, candidate);
}

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
