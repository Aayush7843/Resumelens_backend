import { Types } from "mongoose";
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
export declare const EmailOtpVerification: import("mongoose").Model<any, {}, {}, {}, any, any, any>;
