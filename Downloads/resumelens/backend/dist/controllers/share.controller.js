"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.create = create;
exports.getPreview = getPreview;
exports.revoke = revoke;
const node_crypto_1 = require("node:crypto");
const env_1 = require("../config/env");
const auth_middleware_1 = require("../middleware/auth.middleware");
const PublicScan_model_1 = require("../models/PublicScan.model");
const ResumeAnalysis_model_1 = require("../models/ResumeAnalysis.model");
const ShareLink_model_1 = require("../models/ShareLink.model");
const ApiError_1 = require("../utils/ApiError");
const resume_validator_1 = require("../validators/resume.validator");
async function create(request, response) {
    const { reportId } = (0, resume_validator_1.parseRequest)(resume_validator_1.shareCreateSchema, request.body);
    let report;
    let ownerId;
    let sourceScanTokenHash;
    let storedReportId;
    if (request.auth) {
        ownerId = (0, auth_middleware_1.authenticatedUserId)(request);
        const analysis = await ResumeAnalysis_model_1.ResumeAnalysis.findOne({
            _id: reportId,
            userId: ownerId,
        });
        if (!analysis) {
            throw new ApiError_1.ApiError(404, "RESUME_NOT_FOUND", "Resume report was not found.");
        }
        report = analysis.report;
        storedReportId = analysis._id;
    }
    else {
        const tokenHash = (0, node_crypto_1.createHash)("sha256").update(reportId).digest("hex");
        const scan = await PublicScan_model_1.PublicScan.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() },
        });
        if (!scan) {
            throw new ApiError_1.ApiError(404, "PUBLIC_SCAN_NOT_FOUND", "This public scan is unavailable or expired.");
        }
        report = scan.report;
        sourceScanTokenHash = tokenHash;
    }
    const rawToken = (0, node_crypto_1.randomBytes)(32).toString("base64url");
    const revokeToken = (0, node_crypto_1.randomBytes)(32).toString("base64url");
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + 7 * 24 * 60 * 60 * 1000);
    const preview = createSanitizedPreview(report, rawToken, expiresAt.toISOString());
    await ShareLink_model_1.ShareLink.create({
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
        url: `${env_1.env.FRONTEND_URLS[0]}/preview/${rawToken}`,
        createdAt: createdAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        revokeToken,
        isDemoData: false,
    });
}
async function getPreview(request, response) {
    const tokenHash = hashToken(request.params.id);
    const link = await ShareLink_model_1.ShareLink.findOne({ tokenHash });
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
async function revoke(request, response) {
    const tokenHash = hashToken(request.params.id);
    const link = await ShareLink_model_1.ShareLink.findOne({ tokenHash }).select("+revokeTokenHash");
    if (!link)
        throw new ApiError_1.ApiError(404, "SHARE_NOT_FOUND", "Share link was not found.");
    if (request.auth) {
        if (!link.userId || link.userId.toString() !== request.auth.userId.toString()) {
            throw new ApiError_1.ApiError(403, "FORBIDDEN", "You cannot revoke this share link.");
        }
    }
    else {
        const revokeToken = request.header("x-share-revoke-token");
        if (!revokeToken || hashToken(revokeToken) !== link.revokeTokenHash) {
            throw new ApiError_1.ApiError(403, "FORBIDDEN", "A valid share revocation token is required.");
        }
    }
    await link.deleteOne();
    response.status(200).json({ revoked: true });
}
function createSanitizedPreview(report, id, expiresAt) {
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
function invalidPreview(id) {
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
function hashToken(token) {
    return (0, node_crypto_1.createHash)("sha256").update(token).digest("hex");
}
//# sourceMappingURL=share.controller.js.map