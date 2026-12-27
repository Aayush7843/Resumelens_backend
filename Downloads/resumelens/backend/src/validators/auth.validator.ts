import { z } from "zod";
import { ApiError } from "../utils/ApiError";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  targetRole: z.string().trim().max(120).default("Software Engineer"),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email().max(254),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email().max(254),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
  rememberMe: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: z.string().min(8).max(128),
});

export const profileUpdateSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().max(254).optional(),
    phone: z.string().trim().max(40).optional(),
    location: z.string().trim().max(160).optional(),
    bio: z.string().trim().max(1200).optional(),
    profileImage: z
      .string()
      .trim()
      .max(2048)
      .refine((value) => value === "" || /^https?:\/\//i.test(value), "Profile image must be an HTTP(S) URL.")
      .optional(),
    targetRole: z.string().trim().max(120).optional(),
    experienceLevel: z.enum(["student", "entry", "mid", "senior"]).optional(),
    institutionOrCompany: z.string().trim().max(160).optional(),
    skills: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one profile field.");

export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export const validateBody = <T>(schema: z.ZodType<T>, body: unknown): T => {
  const result = schema.safeParse(body);
  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const field = issue.path.join(".") || "body";
      details[field] = [...(details[field] ?? []), issue.message];
    }
    throw new ApiError(400, "VALIDATION_ERROR", "Request validation failed.", details);
  }
  return result.data;
};
