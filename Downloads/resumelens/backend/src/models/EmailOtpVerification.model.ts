import { model, models, Schema, Types } from "mongoose";

export interface EmailOtpVerificationRecord {
  _id: Types.ObjectId;
  email: string;
  hashedOtp: string;
  fullName: string;
  passwordHash: string;
  targetRole: string;
  attempts: number;
  expiresAt: Date;
  verifiedAt: Date | null;
  lastSentAt: Date;
  createdAt: Date;
}

const emailOtpVerificationSchema = new Schema<EmailOtpVerificationRecord>(
  {
    email: { type: String, required: true, trim: true, lowercase: true },
    hashedOtp: { type: String, required: true, select: false },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    passwordHash: { type: String, required: true, select: false },
    targetRole: { type: String, required: true, trim: true, maxlength: 120 },
    attempts: { type: Number, required: true, default: 0, min: 0, max: 5 },
    expiresAt: { type: Date, required: true },
    verifiedAt: { type: Date, default: null },
    lastSentAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

emailOtpVerificationSchema.index({ email: 1 }, { unique: true });
emailOtpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const EmailOtpVerification =
  models.EmailOtpVerification ??
  model<EmailOtpVerificationRecord>("EmailOtpVerification", emailOtpVerificationSchema);
