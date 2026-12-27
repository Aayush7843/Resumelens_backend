"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = exports.passwordUpdateSchema = exports.profileUpdateSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.loginSchema = exports.resendOtpSchema = exports.verifyOtpSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
const ApiError_1 = require("../utils/ApiError");
exports.registerSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(120),
    email: zod_1.z.string().trim().email().max(254),
    password: zod_1.z.string().min(8).max(128),
    targetRole: zod_1.z.string().trim().max(120).default("Software Engineer"),
});
exports.verifyOtpSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email().max(254),
    otp: zod_1.z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});
exports.resendOtpSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email().max(254),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email().max(254),
    password: zod_1.z.string().min(1).max(128),
    rememberMe: zod_1.z.boolean().optional().default(true),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email().max(254),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(32).max(256),
    password: zod_1.z.string().min(8).max(128),
});
exports.profileUpdateSchema = zod_1.z
    .object({
    fullName: zod_1.z.string().trim().min(2).max(120).optional(),
    email: zod_1.z.string().trim().email().max(254).optional(),
    phone: zod_1.z.string().trim().max(40).optional(),
    location: zod_1.z.string().trim().max(160).optional(),
    bio: zod_1.z.string().trim().max(1200).optional(),
    profileImage: zod_1.z
        .string()
        .trim()
        .max(2048)
        .refine((value) => value === "" || /^https?:\/\//i.test(value), "Profile image must be an HTTP(S) URL.")
        .optional(),
    targetRole: zod_1.z.string().trim().max(120).optional(),
    experienceLevel: zod_1.z.enum(["student", "entry", "mid", "senior"]).optional(),
    institutionOrCompany: zod_1.z.string().trim().max(160).optional(),
    skills: zod_1.z.array(zod_1.z.string().trim().min(1).max(80)).max(100).optional(),
})
    .strict()
    .refine((value) => Object.keys(value).length > 0, "Provide at least one profile field.");
exports.passwordUpdateSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1).max(128),
    newPassword: zod_1.z.string().min(8).max(128),
});
const validateBody = (schema, body) => {
    const result = schema.safeParse(body);
    if (!result.success) {
        const details = {};
        for (const issue of result.error.issues) {
            const field = issue.path.join(".") || "body";
            details[field] = [...(details[field] ?? []), issue.message];
        }
        throw new ApiError_1.ApiError(400, "VALIDATION_ERROR", "Request validation failed.", details);
    }
    return result.data;
};
exports.validateBody = validateBody;
//# sourceMappingURL=auth.validator.js.map