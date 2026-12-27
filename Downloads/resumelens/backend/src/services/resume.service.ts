import { createHash, randomBytes } from "node:crypto";
import path from "node:path";
import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { Types } from "mongoose";
import { env } from "../config/env";
import { JobMatch } from "../models/JobMatch.model";
import { PublicScan } from "../models/PublicScan.model";
import { ResumeAnalysis } from "../models/ResumeAnalysis.model";
import { ResumeUpload } from "../models/ResumeUpload.model";
import {
  AnalysisHistoryItem,
  JobMatchResult,
  ResumeAnalysisReport,
  ResumeFileFormat,
} from "../types/resume.types";
import { ApiError } from "../utils/ApiError";
import { analyzeJobMatchWithAi, analyzeResumeText } from "./aiAnalysis.service";

interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export async function saveUploadedResume(
  userId: Types.ObjectId,
  file: UploadedFile
): Promise<{
  resumeId: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: ResumeFileFormat;
  uploadedAt: string;
  isDemoData: false;
}> {
  const fileType = getValidatedFileType(file);
  const fileName = safeFileName(file.originalname);
  const upload = await ResumeUpload.create({
    userId,
    fileName,
    fileSizeBytes: file.size,
    fileType,
    fileData: file.buffer,
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
  });
  return {
    resumeId: upload._id.toString(),
    fileName,
    fileSizeBytes: file.size,
    fileType,
    uploadedAt: upload.createdAt.toISOString(),
    isDemoData: false,
  };
}

export async function analyzeUploadedResume(
  userId: Types.ObjectId,
  input: {
    resumeId: string;
    targetRole: string;
    jobDescription?: string;
  }
): Promise<ResumeAnalysisReport> {
  if (!Types.ObjectId.isValid(input.resumeId)) {
    throw new ApiError(400, "INVALID_UPLOAD_ID", "The uploaded resume identifier is invalid.");
  }
  const upload = await ResumeUpload.findOne({
    _id: new Types.ObjectId(input.resumeId),
    userId,
    expiresAt: { $gt: new Date() },
  }).select("+fileData");
  if (!upload) {
    throw new ApiError(404, "UPLOAD_NOT_FOUND", "This uploaded resume expired or does not belong to your account.");
  }

  const resumeText = await extractResumeText(Buffer.from(upload.fileData), upload.fileType);
  const reportId = new Types.ObjectId();
  const report = await analyzeResumeText(
    resumeText,
    input.targetRole,
    {
      id: reportId.toString(),
      fileName: upload.fileName,
      fileSizeBytes: upload.fileSizeBytes,
      fileType: upload.fileType,
    },
    input.jobDescription
  );
  const analyzedAt = new Date(report.analyzedAt);

  let matchSnapshot: JobMatchResult | undefined;
  if (input.jobDescription?.trim()) {
    matchSnapshot = await createSnapshotMatch(
      resumeText,
      reportId,
      input.targetRole,
      input.jobDescription.trim()
    );
    report.jobMatchSnapshot = matchSnapshot;
  }

  await ResumeAnalysis.create({
    _id: reportId,
    userId,
    fileName: report.fileName,
    fileType: report.fileType,
    fileSizeBytes: report.fileSizeBytes,
    targetRole: report.targetRole,
    resumeText,
    overallScore: report.overallScore,
    atsScore: report.atsScore,
    sectionScores: report.sectionScores,
    contactInformation: report.contactFields,
    technicalSkills: report.technicalSkills,
    softSkills: report.softSkills,
    missingSkills: report.missingSkills,
    experienceAnalysis: report.experienceAnalysis,
    educationAnalysis: report.educationAnalysis,
    projectAnalysis: report.projectAnalysis,
    formattingAnalysis: report.formattingAnalysis,
    keywordAnalysis: report.missingKeywords,
    strengths: report.strengths,
    weaknesses: report.weaknesses,
    improvementSuggestions: report.recommendations,
    rewrittenBullets: report.bulletImprovements,
    jobMatchSnapshot: matchSnapshot,
    report,
    analyzedAt,
  });

  if (matchSnapshot) {
    await JobMatch.create({
      _id: new Types.ObjectId(matchSnapshot.id),
      userId,
      resumeId: reportId,
      jobTitle: matchSnapshot.jobTitle,
      jobDescription: input.jobDescription,
      result: matchSnapshot,
      analyzedAt,
    });
  }

  try {
    await ResumeUpload.deleteOne({ _id: upload._id, userId });
  } catch (error) {
    console.error("Could not remove processed resume upload:", error);
  }
  return report;
}

export async function createQuickScan(
  file: UploadedFile,
  targetRole: string,
  jobDescription?: string
): Promise<{
  id: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: ResumeFileFormat;
  targetRole: string;
  analyzedAt: string;
  overallScore: number;
  atsScore: number;
  jobMatchScore?: number;
  matchedJobKeywords?: string[];
  missingJobKeywords?: string[];
  topIssues: { title: string; priority: "high" | "medium" | "low"; section: string; detail: string }[];
  missingKeywords: string[];
  weakActionVerbs: string[];
  formattingIssues: string[];
  missingAchievements: string[];
  generalSuggestions: string[];
  fullReportDraft: ResumeAnalysisReport;
  isDemoData: false;
}> {
  const fileType = getValidatedFileType(file);
  const fileName = safeFileName(file.originalname);
  const resumeText = await extractResumeText(file.buffer, fileType);
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const report = await analyzeResumeText(
    resumeText,
    targetRole,
    { id: rawToken, fileName, fileSizeBytes: file.size, fileType },
    jobDescription
  );

  if (jobDescription?.trim()) {
    report.jobMatchSnapshot = await createSnapshotMatch(
      resumeText,
      new Types.ObjectId(),
      targetRole,
      jobDescription.trim(),
      rawToken
    );
  }

  await PublicScan.create({
    tokenHash,
    report,
    resumeText,
    jobDescription: jobDescription?.trim() ?? "",
    expiresAt: new Date(Date.now() + env.PUBLIC_SCAN_TTL_HOURS * 60 * 60 * 1000),
  });
  return toQuickReport(report);
}

export async function claimQuickScan(
  userId: Types.ObjectId,
  publicScanId: string
): Promise<ResumeAnalysisReport> {
  const tokenHash = createHash("sha256").update(publicScanId).digest("hex");
  const scan = await PublicScan.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  }).select("+resumeText +jobDescription");
  if (!scan) {
    throw new ApiError(404, "PUBLIC_SCAN_NOT_FOUND", "This public scan is unavailable or expired.");
  }

  const analysisId = new Types.ObjectId();
  const jobMatchSnapshot = scan.report.jobMatchSnapshot
    ? {
        ...scan.report.jobMatchSnapshot,
        id: new Types.ObjectId().toString(),
        resumeId: analysisId.toString(),
      }
    : undefined;
  const report: ResumeAnalysisReport = {
    ...scan.report,
    id: analysisId.toString(),
    isDemoData: false,
    jobMatchSnapshot,
  };
  await ResumeAnalysis.create({
    _id: analysisId,
    userId,
    fileName: report.fileName,
    fileType: report.fileType,
    fileSizeBytes: report.fileSizeBytes,
    targetRole: report.targetRole,
    resumeText: scan.resumeText,
    overallScore: report.overallScore,
    atsScore: report.atsScore,
    sectionScores: report.sectionScores,
    contactInformation: report.contactFields,
    technicalSkills: report.technicalSkills,
    softSkills: report.softSkills,
    missingSkills: report.missingSkills,
    experienceAnalysis: report.experienceAnalysis,
    educationAnalysis: report.educationAnalysis,
    projectAnalysis: report.projectAnalysis,
    formattingAnalysis: report.formattingAnalysis,
    keywordAnalysis: report.missingKeywords,
    strengths: report.strengths,
    weaknesses: report.weaknesses,
    improvementSuggestions: report.recommendations,
    rewrittenBullets: report.bulletImprovements,
    jobMatchSnapshot: report.jobMatchSnapshot,
    report,
    analyzedAt: new Date(report.analyzedAt),
  });
  if (jobMatchSnapshot) {
    await JobMatch.create({
      _id: new Types.ObjectId(jobMatchSnapshot.id),
      userId,
      resumeId: analysisId,
      jobTitle: jobMatchSnapshot.jobTitle,
      jobDescription: scan.jobDescription ?? "",
      result: jobMatchSnapshot,
      analyzedAt: new Date(jobMatchSnapshot.analyzedAt),
    });
  }
  await PublicScan.deleteOne({ _id: scan._id });
  return report;
}

export async function getResumeHistory(
  userId: Types.ObjectId,
  options: { search?: string; fileType?: ResumeFileFormat; sort?: "date" | "score"; order?: "asc" | "desc"; page: number; limit: number }
): Promise<{ items: AnalysisHistoryItem[]; total: number }> {
  const filter: Record<string, unknown> = { userId };
  if (options.fileType) filter.fileType = options.fileType;
  if (options.search?.trim()) {
    const literal = escapeRegex(options.search.trim().slice(0, 100));
    filter.$or = [
      { fileName: { $regex: literal, $options: "i" } },
      { targetRole: { $regex: literal, $options: "i" } },
    ];
  }
  const sortField = options.sort === "score" ? "overallScore" : "analyzedAt";
  const direction = options.order === "asc" ? 1 : -1;
  const [analyses, total] = await Promise.all([
    ResumeAnalysis.find(filter)
      .sort({ [sortField]: direction, _id: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .lean(),
    ResumeAnalysis.countDocuments(filter),
  ]);
  return {
    items: analyses.map((analysis) => ({
      id: String(analysis._id),
      fileName: analysis.fileName,
      fileType: analysis.fileType,
      targetRole: analysis.targetRole,
      analyzedAt: analysis.analyzedAt.toISOString(),
      overallScore: analysis.overallScore,
      atsScore: analysis.atsScore,
      lastJobMatchScore: analysis.jobMatchSnapshot?.matchPercentage,
      lastMatchedJobTitle: analysis.jobMatchSnapshot?.jobTitle,
      isDemoData: false,
    })),
    total,
  };
}

export async function getResumeReport(userId: Types.ObjectId, id: string): Promise<ResumeAnalysisReport> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "INVALID_RESUME_ID", "The resume report identifier is invalid.");
  }
  const analysis = await ResumeAnalysis.findOne({ _id: new Types.ObjectId(id), userId });
  if (!analysis) throw new ApiError(404, "RESUME_NOT_FOUND", "Resume report was not found.");
  return analysis.report;
}

export async function deleteResumeReport(userId: Types.ObjectId, id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "INVALID_RESUME_ID", "The resume report identifier is invalid.");
  }
  const analysisId = new Types.ObjectId(id);
  const analysis = await ResumeAnalysis.findOneAndDelete({ _id: analysisId, userId });
  if (!analysis) throw new ApiError(404, "RESUME_NOT_FOUND", "Resume report was not found.");
  await Promise.all([
    JobMatch.deleteMany({ resumeId: analysisId, userId }),
    (await import("../models/ShareLink.model.js")).ShareLink.deleteMany({ reportId: analysisId, userId }),
  ]);
}

export async function extractResumeText(
  fileBuffer: Buffer,
  fileType: ResumeFileFormat
): Promise<string> {
  try {
    let text: string;
    if (fileType === "pdf") {
      const parsed = await pdfParse(fileBuffer);
      text = parsed.text;
    } else {
      const parsed = await mammoth.extractRawText({ buffer: fileBuffer });
      text = parsed.value;
    }

    const normalized = text.replace(/\u0000/g, "").replace(/\r\n?/g, "\n").trim();
    if (normalized.length < 20) {
      throw new ApiError(422, "DOCUMENT_TEXT_EMPTY", "Could not extract enough readable text from this resume.");
    }
    if (normalized.length > 40000) {
      throw new ApiError(413, "DOCUMENT_TOO_LONG", "The extracted resume text exceeds the 40,000 character limit.");
    }
    return normalized;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(422, "DOCUMENT_PARSE_FAILED", "Could not read this PDF or DOCX resume.");
  }
}

function getValidatedFileType(file: UploadedFile): ResumeFileFormat {
  const extension = path.extname(file.originalname).toLowerCase();
  if (!file.buffer.length || file.size !== file.buffer.length) {
    throw new ApiError(400, "INVALID_FILE", "The uploaded file is empty or invalid.");
  }
  if (file.size > env.MAX_UPLOAD_BYTES) {
    throw new ApiError(413, "FILE_TOO_LARGE", "Resume exceeds the 5 MB upload limit.");
  }
  if (extension === ".pdf" && file.mimetype === "application/pdf") {
    if (file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new ApiError(400, "INVALID_FILE", "The file content does not match a valid PDF.");
    }
    return "pdf";
  }
  if (
    extension === ".docx" &&
    file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    if (file.buffer[0] !== 0x50 || file.buffer[1] !== 0x4b) {
      throw new ApiError(400, "INVALID_FILE", "The file content does not match a valid DOCX document.");
    }
    return "docx";
  }
  throw new ApiError(400, "INVALID_FILE_TYPE", "Upload a PDF or DOCX resume.");
}

function safeFileName(originalname: string): string {
  const name = originalname
    .replace(/[\\/\u0000-\u001f\u007f]/g, "_")
    .trim()
    .slice(-255);
  return name || "resume";
}

function toQuickReport(report: ResumeAnalysisReport) {
  const formatChecks = report.atsChecks
    .filter((check) => check.status !== "pass")
    .map((check) => `${check.rule}: ${check.detail}`);
  const quickReport = {
    id: report.id,
    fileName: report.fileName,
    fileSizeBytes: report.fileSizeBytes,
    fileType: report.fileType,
    targetRole: report.targetRole,
    analyzedAt: report.analyzedAt,
    overallScore: report.overallScore,
    atsScore: report.atsScore,
    topIssues: report.recommendations.slice(0, 4).map(({ title, priority, section, description }) => ({
      title,
      priority,
      section,
      detail: description,
    })),
    missingKeywords: report.missingKeywords.map((item) => item.keyword),
    weakActionVerbs: report.weakVerbs.map(
      (item) => `"${item.weakPhrase}" → try ${item.betterVerbs.slice(0, 2).join(" / ")}`
    ),
    formattingIssues: formatChecks,
    missingAchievements: report.missingAchievements.map(
      (item) => `${item.section}: ${item.suggestedMetric}`
    ),
    generalSuggestions: [
      ...report.summaryAnalysis.recommendations,
      ...report.experienceAnalysis.recommendations.slice(0, 1),
    ],
    fullReportDraft: report,
    isDemoData: false as const,
  };

  return {
    ...quickReport,
    ...(report.jobMatchSnapshot
      ? {
          jobMatchScore: report.jobMatchSnapshot.matchPercentage,
          matchedJobKeywords: report.jobMatchSnapshot.matchedSkills,
          missingJobKeywords: report.jobMatchSnapshot.missingSkills,
        }
      : {}),
  };
}

async function createSnapshotMatch(
  resumeText: string,
  resumeId: Types.ObjectId,
  jobTitle: string,
  jobDescription: string,
  id = new Types.ObjectId().toString()
): Promise<JobMatchResult> {
  const result = await analyzeJobMatchWithAi(resumeText, jobTitle, jobDescription);
  return {
    id,
    resumeId: resumeId.toString(),
    jobTitle,
    matchPercentage: result.matchPercentage,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills,
    partialMatches: result.partialMatches,
    suggestions: result.suggestions,
    relevantExperience: result.relevantExperience,
    analyzedAt: new Date().toISOString(),
    isDemoData: false,
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
