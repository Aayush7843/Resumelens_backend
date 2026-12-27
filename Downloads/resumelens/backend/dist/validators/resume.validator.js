"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shareCreateSchema = exports.jobMatchRequestSchema = exports.analyzeRequestSchema = exports.aiJobMatchSchema = exports.aiAnalysisSchema = void 0;
exports.parseRequest = parseRequest;
const zod_1 = require("zod");
const ApiError_1 = require("../utils/ApiError");
const priority = zod_1.z.enum(["high", "medium", "low"]);
const checkStatus = zod_1.z.enum(["pass", "warning", "fail"]);
const skillSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100),
    category: zod_1.z.enum(["language", "framework", "tool", "database", "cloud", "soft"]),
    proficiencySignal: zod_1.z.enum(["strong", "moderate", "mentioned"]),
    occurrences: zod_1.z.number().int().min(0).max(1000),
}).strict();
const sectionFeedbackSchema = zod_1.z.object({
    sectionName: zod_1.z.string().min(1).max(80),
    score: zod_1.z.number().int().min(0).max(100),
    status: checkStatus,
    summary: zod_1.z.string().min(1).max(1000),
    observations: zod_1.z.array(zod_1.z.string().max(500)).max(20),
    recommendations: zod_1.z.array(zod_1.z.string().max(500)).max(20),
}).strict();
exports.aiAnalysisSchema = zod_1.z.object({
    overallScore: zod_1.z.number().int().min(0).max(100),
    atsScore: zod_1.z.number().int().min(0).max(100),
    sectionScores: zod_1.z.object({
        formatting: zod_1.z.number().int().min(0).max(100),
        skills: zod_1.z.number().int().min(0).max(100),
        experience: zod_1.z.number().int().min(0).max(100),
        education: zod_1.z.number().int().min(0).max(100),
        projects: zod_1.z.number().int().min(0).max(100),
    }).strict(),
    technicalSkills: zod_1.z.array(skillSchema).max(100),
    softSkills: zod_1.z.array(skillSchema).max(100),
    missingSkills: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(100),
    missingKeywords: zod_1.z.array(zod_1.z.object({
        keyword: zod_1.z.string().min(1).max(100),
        category: zod_1.z.string().min(1).max(80),
        importance: priority,
        reason: zod_1.z.string().min(1).max(500),
    }).strict()).max(100),
    strengths: zod_1.z.array(zod_1.z.string().min(1).max(500)).max(30),
    weaknesses: zod_1.z.array(zod_1.z.string().min(1).max(500)).max(30),
    recommendations: zod_1.z.array(zod_1.z.object({
        title: zod_1.z.string().min(1).max(160),
        priority,
        section: zod_1.z.string().min(1).max(80),
        description: zod_1.z.string().min(1).max(1000),
    }).strict()).max(30),
    atsChecks: zod_1.z.array(zod_1.z.object({
        rule: zod_1.z.string().min(1).max(120),
        status: checkStatus,
        detail: zod_1.z.string().min(1).max(500),
    }).strict()).max(30),
    contactFields: zod_1.z.array(zod_1.z.object({
        field: zod_1.z.enum(["Email", "Phone", "LinkedIn", "GitHub", "Portfolio", "Location"]),
        present: zod_1.z.boolean(),
        detail: zod_1.z.string().min(1).max(300),
    }).strict()).length(6),
    contactAnalysis: sectionFeedbackSchema,
    summaryAnalysis: sectionFeedbackSchema,
    formattingAnalysis: sectionFeedbackSchema,
    experienceAnalysis: sectionFeedbackSchema,
    educationAnalysis: sectionFeedbackSchema,
    projectAnalysis: sectionFeedbackSchema,
    weakVerbs: zod_1.z.array(zod_1.z.object({
        weakPhrase: zod_1.z.string().min(1).max(300),
        betterVerbs: zod_1.z.array(zod_1.z.string().min(1).max(80)).max(10),
        section: zod_1.z.string().min(1).max(80),
        contextNote: zod_1.z.string().min(1).max(500),
    }).strict()).max(30),
    missingAchievements: zod_1.z.array(zod_1.z.object({
        section: zod_1.z.string().min(1).max(80),
        currentObservation: zod_1.z.string().min(1).max(500),
        suggestedMetric: zod_1.z.string().min(1).max(500),
    }).strict()).max(30),
    bulletImprovements: zod_1.z.array(zod_1.z.object({
        section: zod_1.z.string().min(1).max(80),
        issue: zod_1.z.string().min(1).max(300),
        before: zod_1.z.string().min(1).max(800),
        after: zod_1.z.string().min(1).max(800),
        suggestedVerbs: zod_1.z.array(zod_1.z.string().min(1).max(80)).max(10),
        category: zod_1.z.enum(["impact", "verbs", "keywords", "clarity"]),
    }).strict()).max(30),
    actionVerbsToAdd: zod_1.z.array(zod_1.z.string().min(1).max(80)).max(30),
}).strict();
exports.aiJobMatchSchema = zod_1.z.object({
    matchPercentage: zod_1.z.number().int().min(0).max(100),
    matchedSkills: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(100),
    missingSkills: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(100),
    partialMatches: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(100),
    suggestions: zod_1.z.array(zod_1.z.object({
        title: zod_1.z.string().min(1).max(160),
        detail: zod_1.z.string().min(1).max(1000),
        priority,
    }).strict()).max(30),
    relevantExperience: zod_1.z.array(zod_1.z.string().min(1).max(500)).max(20),
}).strict();
exports.analyzeRequestSchema = zod_1.z.object({
    resumeId: zod_1.z.string().min(1).max(100),
    fileName: zod_1.z.string().max(255).optional(),
    fileSizeBytes: zod_1.z.number().int().positive().max(5 * 1024 * 1024).optional(),
    fileType: zod_1.z.enum(["pdf", "docx"]).optional(),
    targetRole: zod_1.z.string().trim().min(1).max(120),
    jobDescription: zod_1.z.string().trim().max(20000).optional(),
}).strict();
exports.jobMatchRequestSchema = zod_1.z.object({
    resumeId: zod_1.z.string().min(1).max(100),
    jobTitle: zod_1.z.string().trim().min(1).max(120),
    jobDescription: zod_1.z.string().trim().min(30).max(20000),
}).strict();
exports.shareCreateSchema = zod_1.z.object({
    reportId: zod_1.z.string().min(1).max(100),
}).strict();
function parseRequest(schema, value) {
    const parsed = schema.safeParse(value);
    if (parsed.success)
        return parsed.data;
    const details = {};
    for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "body";
        details[key] = [...(details[key] ?? []), issue.message];
    }
    throw new ApiError_1.ApiError(400, "VALIDATION_ERROR", "Request validation failed.", details);
}
//# sourceMappingURL=resume.validator.js.map