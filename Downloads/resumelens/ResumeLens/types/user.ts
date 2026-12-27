export type ThemePreference = "light" | "dark" | "system";
export type ColorPalette = "indigo" | "sage" | "ocean";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  profileImage?: string;
  targetRole: string;
  experienceLevel: "student" | "entry" | "mid" | "senior";
  institutionOrCompany?: string;
  skills?: string[];
  createdAt: string;
  updatedAt?: string;
  totalResumes?: number;
  averageResumeScore?: number;
  latestAtsScore?: number | null;
}

export interface AuthSession {
  user: UserProfile;
  token?: string;
  isDemoSession: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  targetRole: string;
}

export interface PendingEmailVerification {
  email: string;
  verificationRequired: true;
  resendAfterSeconds: number;
  alreadyPending?: boolean;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface ResendOtpResult {
  email: string;
  resendAfterSeconds: number;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface UserSettings {
  theme: ThemePreference;
  colorPalette?: ColorPalette;
  compactTables: boolean;
  autoRunAtsChecks: boolean;
  emailNotifications: boolean;
}
