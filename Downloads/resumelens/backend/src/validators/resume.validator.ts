import { z } from "zod";
import { ApiError } from "../utils/ApiError";

const priority = z.enum(["high", "medium", "low"]);
const checkStatus = z.enum(["pass", "warning", "fail"]);

const skillSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.enum(["language", "framework", "tool", "database", "cloud", "soft"]),
  proficiencySignal: z.enum(["strong", "moderate", "mentioned"]),
  occurrences: z.number().int().min(0).max(1000),
}).strict();

const sectionFeedbackSchema = z.object({
  sectionName: z.string().min(1).max(80),
  score: z.number().int().min(0).max(100),
  status: checkStatus,
  summary: z.string().min(1).max(1000),
  observations: z.array(z.string().max(500)).max(20),
  recommendations: z.array(z.string().max(500)).max(20),
}).strict();

export const aiAnalysisSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  atsScore: z.number().int().min(0).max(100),
  sectionScores: z.object({
    formatting: z.number().int().min(0).max(100),
    skills: z.number().int().min(0).max(100),
    experience: z.number().int().min(0).max(100),
    education: z.number().int().min(0).max(100),
    projects: z.number().int().min(0).max(100),
  }).strict(),
  technicalSkills: z.array(skillSchema).max(100),
  softSkills: z.array(skillSchema).max(100),
  missingSkills: z.array(z.string().min(1).max(100)).max(100),
  missingKeywords: z.array(z.object({
    keyword: z.string().min(1).max(100),
    category: z.string().min(1).max(80),
    importance: priority,
    reason: z.string().min(1).max(500),
  }).strict()).max(100),
  strengths: z.array(z.string().min(1).max(500)).max(30),
  weaknesses: z.array(z.string().min(1).max(500)).max(30),
  recommendations: z.array(z.object({
    title: z.string().min(1).max(160),
    priority,
    section: z.string().min(1).max(80),
    description: z.string().min(1).max(1000),
  }).strict()).max(30),
  atsChecks: z.array(z.object({
    rule: z.string().min(1).max(120),
    status: checkStatus,
    detail: z.string().min(1).max(500),
  }).strict()).max(30),
  contactFields: z.array(z.object({
    field: z.enum(["Email", "Phone", "LinkedIn", "GitHub", "Portfolio", "Location"]),
    present: z.boolean(),
    detail: z.string().min(1).max(300),
  }).strict()).length(6),
  contactAnalysis: sectionFeedbackSchema,
  summaryAnalysis: sectionFeedbackSchema,
  formattingAnalysis: sectionFeedbackSchema,
  experienceAnalysis: sectionFeedbackSchema,
  educationAnalysis: sectionFeedbackSchema,
  projectAnalysis: sectionFeedbackSchema,
  weakVerbs: z.array(z.object({
    weakPhrase: z.string().min(1).max(300),
    betterVerbs: z.array(z.string().min(1).max(80)).max(10),
    section: z.string().min(1).max(80),
    contextNote: z.string().min(1).max(500),
  }).strict()).max(30),
  missingAchievements: z.array(z.object({
    section: z.string().min(1).max(80),
    currentObservation: z.string().min(1).max(500),
    suggestedMetric: z.string().min(1).max(500),
  }).strict()).max(30),
  bulletImprovements: z.array(z.object({
    section: z.string().min(1).max(80),
    issue: z.string().min(1).max(300),
    before: z.string().min(1).max(800),
    after: z.string().min(1).max(800),
    suggestedVerbs: z.array(z.string().min(1).max(80)).max(10),
    category: z.enum(["impact", "verbs", "keywords", "clarity"]),
  }).strict()).max(30),
  actionVerbsToAdd: z.array(z.string().min(1).max(80)).max(30),
}).strict();

export const aiJobMatchSchema = z.object({
  matchPercentage: z.number().int().min(0).max(100),
  matchedSkills: z.array(z.string().min(1).max(100)).max(100),
  missingSkills: z.array(z.string().min(1).max(100)).max(100),
  partialMatches: z.array(z.string().min(1).max(100)).max(100),
  suggestions: z.array(z.object({
    title: z.string().min(1).max(160),
    detail: z.string().min(1).max(1000),
    priority,
  }).strict()).max(30),
  relevantExperience: z.array(z.string().min(1).max(500)).max(20),
}).strict();

export const analyzeRequestSchema = z.object({
  resumeId: z.string().min(1).max(100),
  fileName: z.string().max(255).optional(),
  fileSizeBytes: z.number().int().positive().max(5 * 1024 * 1024).optional(),
  fileType: z.enum(["pdf", "docx"]).optional(),
  targetRole: z.string().trim().min(1).max(120),
  jobDescription: z.string().trim().max(20000).optional(),
}).strict();

export const jobMatchRequestSchema = z.object({
  resumeId: z.string().min(1).max(100),
  jobTitle: z.string().trim().min(1).max(120),
  jobDescription: z.string().trim().min(30).max(20000),
}).strict();

export const shareCreateSchema = z.object({
  reportId: z.string().min(1).max(100),
}).strict();

export function parseRequest<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data;

  const details: Record<string, string[]> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path.join(".") || "body";
    details[key] = [...(details[key] ?? []), issue.message];
  }
  throw new ApiError(400, "VALIDATION_ERROR", "Request validation failed.", details);
}
