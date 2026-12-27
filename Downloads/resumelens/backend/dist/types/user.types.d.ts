import { Types } from "mongoose";
export type ExperienceLevel = "student" | "entry" | "mid" | "senior";
export interface UserRecord {
    _id: Types.ObjectId;
    fullName: string;
    email: string;
    emailVerified?: boolean;
    passwordHash: string;
    phone: string;
    location: string;
    bio: string;
    profileImage: string;
    targetRole: string;
    experienceLevel: ExperienceLevel;
    institutionOrCompany: string;
    skills: string[];
    createdAt: Date;
    updatedAt: Date;
}
export interface PublicUserProfile {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    location: string;
    bio: string;
    profileImage: string;
    targetRole: string;
    experienceLevel: ExperienceLevel;
    institutionOrCompany: string;
    skills: string[];
    createdAt: string;
    updatedAt: string;
}
export interface JwtUserPayload {
    sub: string;
    email: string;
}
