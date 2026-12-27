"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const optionalNonEmpty = zod_1.z
    .union([zod_1.z.string().trim().min(1), zod_1.z.literal("")])
    .optional()
    .transform((value) => (value ? value : undefined));
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(["development", "test", "production"]).default("development"),
    PORT: zod_1.z.coerce.number().int().min(1).max(65535).default(5000),
    MONGODB_URI: zod_1.z.string().min(1, "MONGODB_URI is required"),
    JWT_SECRET: zod_1.z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN: zod_1.z.string().regex(/^\d+[smhdw]$/i).default("7d"),
    FRONTEND_URL: zod_1.z
        .string()
        .default("http://localhost:3000")
        .refine((value) => value.split(",").every((url) => zod_1.z.string().url().safeParse(url.trim()).success)),
    AI_API_KEY: optionalNonEmpty,
    AI_MODEL: zod_1.z.string().default("gemini-3.8-flash"),
    AI_BASE_URL: zod_1.z.string().url().default("https://generativelanguage.googleapis.com/v1beta/openai"),
    SMTP_HOST: optionalNonEmpty.transform((value) => value ?? "smtp.gmail.com"),
    SMTP_PORT: zod_1.z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_SECURE: zod_1.z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
    SMTP_USER: optionalNonEmpty,
    SMTP_PASSWORD: optionalNonEmpty,
    SMTP_FROM: optionalNonEmpty,
    PASSWORD_RESET_URL: zod_1.z.string().url().default("http://localhost:3000/reset-password"),
    MAX_UPLOAD_BYTES: zod_1.z.coerce.number().int().min(1).max(5 * 1024 * 1024).default(5 * 1024 * 1024),
    PUBLIC_SCAN_TTL_HOURS: zod_1.z.coerce.number().int().min(1).max(168).default(24),
});
const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    const issues = parsedEnv.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("\n");
    throw new Error(`Invalid backend environment configuration:\n${issues}`);
}
exports.env = {
    ...parsedEnv.data,
    FRONTEND_URLS: parsedEnv.data.FRONTEND_URL.split(",").map((url) => url.trim()),
};
//# sourceMappingURL=env.js.map