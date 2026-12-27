import { createHash, randomBytes } from "node:crypto";
import { Request, Response } from "express";
import { Types } from "mongoose";
import { env } from "../config/env";
import { authenticatedUserId } from "../middleware/auth.middleware";
import { PublicScan } from "../models/PublicScan.model";
import { ResumeAnalysis } from "../models/ResumeAnalysis.model";
import { ShareLink } from "../models/ShareLink.model";
import { PublicSharePreview, ResumeAnalysisReport } from "../types/resume.types";
import { ApiError } from "../utils/ApiError";
import { parseRequest, shareCreateSchema } from "../validators/resume.validator";

export async function create(request: Request, response: Response): Promise<void> {
  const { reportId } = parseRequest(shareCreateSchema, request.body);
  let report: ResumeAnalysisReport;
  let ownerId: ReturnType<typeof authenticatedUserId> | undefined;
  let sourceScanTokenHash: string | undefined;
  let storedReportId: Types.ObjectId | undefined;

  if (request.auth) {
    ownerId = authenticatedUserId(request);
    const analysis = await ResumeAnalysis.findOne({
      _id: reportId,
      userId: ownerId,
    });
    if (!analysis) {
      throw new ApiError(404, "RESUME_NOT_FOUND", "Resume report was not found.");
    }
    report = analysis.report;
    storedReportId = analysis._id;
  } else {
    const tokenHash = createHash("sha256").update(reportId).digest("hex");
    const scan = await PublicScan.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });
    if (!scan) {
      throw new ApiError(404, "PUBLIC_SCAN_NOT_FOUND", "This public scan is unavailable or expired.");
    }
    report = scan.report;
    sourceScanTokenHash = tokenHash;
  }

  const rawToken = randomBytes(32).toString("base64url");
  const revokeToken = randomBytes(32).toString("base64url");
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 7 * 24 * 60 * 60 * 1000);
  const preview = createSanitizedPreview(report, rawToken, expiresAt.toISOString());
  await ShareLink.create({
    userId: ownerId,
    reportId: storedReportId,
    sourceScanTokenHash,
    tokenHash: hashToken(rawToken),
    revokeTokenHash: hashToken(revokeToken),
    preview,
    expiresAt,
  });

  response.status(201).json({
    id: rawToken,
    reportId,
    url: `${env.FRONTEND_URLS[0]}/preview/${rawToken}`,
    createdAt: createdAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    revokeToken,
    isDemoData: false,
  });
}

export async function getPreview(request: Request, response: Response): Promise<void> {
  const tokenHash = hashToken(request.params.id);
  const link = await ShareLink.findOne({ tokenHash });
  if (!link) {
    response.status(200).json(invalidPreview(request.params.id));
    return;
  }
  response.status(200).json({
    ...link.preview,
    id: request.params.id,
    status: link.expiresAt.getTime() <= Date.now() ? "expired" : "valid",
  });
}

export async function revoke(request: Request, response: Response): Promise<void> {
  const tokenHash = hashToken(request.params.id);
  const link = await ShareLink.findOne({ tokenHash }).select("+revokeTokenHash");
  if (!link) throw new ApiError(404, "SHARE_NOT_FOUND", "Share link was not found.");

  if (request.auth) {
    if (!link.userId || link.userId.toString() !== request.auth.userId.toString()) {
      throw new ApiError(403, "FORBIDDEN", "You cannot revoke this share link.");
    }
  } else {
    const revokeToken = request.header("x-share-revoke-token");
    if (!revokeToken || hashToken(revokeToken) !== link.revokeTokenHash) {
      throw new ApiError(403, "FORBIDDEN", "A valid share revocation token is required.");
    }
  }

  await link.deleteOne();
  response.status(200).json({ revoked: true });
}

function createSanitizedPreview(
  report: ResumeAnalysisReport,
  id: string,
  expiresAt: string
): PublicSharePreview {
  return {
    id,
    status: "valid",
    targetRole: report.targetRole,
    analyzedAt: report.analyzedAt,
    expiresAt,
    overallScore: report.overallScore,
    atsScore: report.atsScore,
    jobMatchScore: report.jobMatchSnapshot?.matchPercentage,
    sectionScores: report.sectionScores,
    topStrengths: report.strengths.slice(0, 3),
    topImprovements: report.recommendations.slice(0, 4).map((recommendation) => recommendation.title),
    highlightedSkills: report.technicalSkills.slice(0, 8).map((skill) => skill.name),
    missingKeywords: report.missingKeywords.map((item) => item.keyword).slice(0, 20),
    isDemoData: false,
  };
}

function invalidPreview(id: string): PublicSharePreview {
  return {
    id,
    status: "invalid",
    targetRole: "",
    analyzedAt: new Date().toISOString(),
    expiresAt: new Date().toISOString(),
    overallScore: 0,
    atsScore: 0,
    sectionScores: { formatting: 0, skills: 0, experience: 0, education: 0, projects: 0 },
    topStrengths: [],
    topImprovements: [],
    highlightedSkills: [],
    missingKeywords: [],
    isDemoData: false,
  };
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
