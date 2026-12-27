import { Types } from "mongoose";
import { PublicUserProfile, UserRecord } from "../types/user.types";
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
export declare function toPublicUser(user: UserRecord): PublicUserProfile;
export declare function registerUser(input: {
    fullName: string;
    email: string;
    password: string;
    targetRole?: string;
}): Promise<PendingEmailVerification>;
export declare function verifyRegistrationOtp(input: {
    email: string;
    otp: string;
}): Promise<AuthSession>;
export declare function resendRegistrationOtp(emailAddress: string): Promise<{
    email: string;
    resendAfterSeconds: number;
}>;
export declare function loginUser(input: {
    email: string;
    password: string;
    rememberMe?: boolean;
}): Promise<AuthSession>;
export declare function getUserProfile(userId: Types.ObjectId): Promise<PublicUserProfile>;
export declare function updateUserProfile(userId: Types.ObjectId, update: Partial<Pick<UserRecord, "fullName" | "email" | "phone" | "location" | "bio" | "profileImage" | "targetRole" | "experienceLevel" | "institutionOrCompany" | "skills">>): Promise<PublicUserProfile>;
export declare function updatePassword(userId: Types.ObjectId, currentPassword: string, newPassword: string): Promise<void>;
export declare function deleteUserAccount(userId: Types.ObjectId): Promise<void>;
export declare function requestPasswordReset(emailAddress: string): Promise<{
    sent: true;
}>;
export declare function resetUserPassword(token: string, password: string): Promise<void>;
