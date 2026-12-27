"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveUploadedResume = saveUploadedResume;
exports.analyzeUploadedResume = analyzeUploadedResume;
exports.createQuickScan = createQuickScan;
exports.claimQuickScan = claimQuickScan;
exports.getResumeHistory = getResumeHistory;
exports.getResumeReport = getResumeReport;
exports.deleteResumeReport = deleteResumeReport;
exports.extractResumeText = extractResumeText;
const node_crypto_1 = require("node:crypto");
const node_path_1 = __importDefault(require("node:path"));
const mammoth_1 = __importDefault(require("mammoth"));
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const mongoose_1 = require("mongoose");
const env_1 = require("../config/env");
const JobMatch_model_1 = require("../models/JobMatch.model");
const PublicScan_model_1 = require("../models/PublicScan.model");
const ResumeAnalysis_model_1 = require("../models/ResumeAnalysis.model");
const ResumeUpload_model_1 = require("../models/ResumeUpload.model");
const ApiError_1 = require("../utils/ApiError");
const aiAnalysis_service_1 = require("./aiAnalysis.service");
async function saveUploadedResume(userId, file) {
    const fileType = getValidatedFileType(file);
    const fileName = safeFileName(file.originalname);
    const upload = await ResumeUpload_model_1.ResumeUpload.create({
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
async function analyzeUploadedResume(userId, input) {
    if (!mongoose_1.Types.ObjectId.isValid(input.resumeId)) {
        throw new ApiError_1.ApiError(400, "INVALID_UPLOAD_ID", "The uploaded resume identifier is invalid.");
    }
    const upload = await ResumeUpload_model_1.ResumeUpload.findOne({
        _id: new mongoose_1.Types.ObjectId(input.resumeId),
        userId,
        expiresAt: { $gt: new Date() },
    }).select("+fileData");
    if (!upload) {
        throw new ApiError_1.ApiError(404, "UPLOAD_NOT_FOUND", "This uploaded resume expired or does not belong to your account.");
    }
    const resumeText = await extractResumeText(Buffer.from(upload.fileData), upload.fileType);
    const reportId = new mongoose_1.Types.ObjectId();
    const report = await (0, aiAnalysis_service_1.analyzeResumeText)(resumeText, input.targetRole, {
        id: reportId.toString(),
        fileName: upload.fileName,
        fileSizeBytes: upload.fileSizeBytes,
        fileType: upload.fileType,
    }, input.jobDescription);
    const analyzedAt = new Date(report.analyzedAt);
    let matchSnapshot;
    if (input.jobDescription?.trim()) {
        matchSnapshot = await createSnapshotMatch(resumeText, reportId, input.targetRole, input.jobDescription.trim());
        report.jobMatchSnapshot = matchSnapshot;
    }
    await ResumeAnalysis_model_1.ResumeAnalysis.create({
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
        await JobMatch_model_1.JobMatch.create({
            _id: new mongoose_1.Types.ObjectId(matchSnapshot.id),
            userId,
            resumeId: reportId,
            jobTitle: matchSnapshot.jobTitle,
            jobDescription: input.jobDescription,
            result: matchSnapshot,
            analyzedAt,
        });
    }
    try {
        await ResumeUpload_model_1.ResumeUpload.deleteOne({ _id: upload._id, userId });
    }
    catch (error) {
        console.error("Could not remove processed resume upload:", error);
    }
    return report;
}
async function createQuickScan(file, targetRole, jobDescription) {
    const fileType = getValidatedFileType(file);
    const fileName = safeFileName(file.originalname);
    const resumeText = await extractResumeText(file.buffer, fileType);
    const rawToken = (0, node_crypto_1.randomBytes)(32).toString("base64url");
    const tokenHash = (0, node_crypto_1.createHash)("sha256").update(rawToken).digest("hex");
    const report = await (0, aiAnalysis_service_1.analyzeResumeText)(resumeText, targetRole, { id: rawToken, fileName, fileSizeBytes: file.size, fileType }, jobDescription);
    if (jobDescription?.trim()) {
        report.jobMatchSnapshot = await createSnapshotMatch(resumeText, new mongoose_1.Types.ObjectId(), targetRole, jobDescription.trim(), rawToken);
    }
    await PublicScan_model_1.PublicScan.create({
        tokenHash,
        report,
        resumeText,
        jobDescription: jobDescription?.trim() ?? "",
        expiresAt: new Date(Date.now() + env_1.env.PUBLIC_SCAN_TTL_HOURS * 60 * 60 * 1000),
    });
    return toQuickReport(report);
}
async function claimQuickScan(userId, publicScanId) {
    const tokenHash = (0, node_crypto_1.createHash)("sha256").update(publicScanId).digest("hex");
    const scan = await PublicScan_model_1.PublicScan.findOne({
        tokenHash,
        expiresAt: { $gt: new Date() },
    }).select("+resumeText +jobDescription");
    if (!scan) {
        throw new ApiError_1.ApiError(404, "PUBLIC_SCAN_NOT_FOUND", "This public scan is unavailable or expired.");
    }
    const analysisId = new mongoose_1.Types.ObjectId();
    const jobMatchSnapshot = scan.report.jobMatchSnapshot
        ? {
            ...scan.report.jobMatchSnapshot,
            id: new mongoose_1.Types.ObjectId().toString(),
            resumeId: analysisId.toString(),
        }
        : undefined;
    const report = {
        ...scan.report,
        id: analysisId.toString(),
        isDemoData: false,
        jobMatchSnapshot,
    };
    await ResumeAnalysis_model_1.ResumeAnalysis.create({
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
        await JobMatch_model_1.JobMatch.create({
            _id: new mongoose_1.Types.ObjectId(jobMatchSnapshot.id),
            userId,
            resumeId: analysisId,
            jobTitle: jobMatchSnapshot.jobTitle,
            jobDescription: scan.jobDescription ?? "",
            result: jobMatchSnapshot,
            analyzedAt: new Date(jobMatchSnapshot.analyzedAt),
        });
    }
    await PublicScan_model_1.PublicScan.deleteOne({ _id: scan._id });
    return report;
}
async function getResumeHistory(userId, options) {
    const filter = { userId };
    if (options.fileType)
        filter.fileType = options.fileType;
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
        ResumeAnalysis_model_1.ResumeAnalysis.find(filter)
            .sort({ [sortField]: direction, _id: -1 })
            .skip((options.page - 1) * options.limit)
            .limit(options.limit)
            .lean(),
        ResumeAnalysis_model_1.ResumeAnalysis.countDocuments(filter),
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
async function getResumeReport(userId, id) {
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        throw new ApiError_1.ApiError(400, "INVALID_RESUME_ID", "The resume report identifier is invalid.");
    }
    const analysis = await ResumeAnalysis_model_1.ResumeAnalysis.findOne({ _id: new mongoose_1.Types.ObjectId(id), userId });
    if (!analysis)
        throw new ApiError_1.ApiError(404, "RESUME_NOT_FOUND", "Resume report was not found.");
    return analysis.report;
}
async function deleteResumeReport(userId, id) {
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        throw new ApiError_1.ApiError(400, "INVALID_RESUME_ID", "The resume report identifier is invalid.");
    }
    const analysisId = new mongoose_1.Types.ObjectId(id);
    const analysis = await ResumeAnalysis_model_1.ResumeAnalysis.findOneAndDelete({ _id: analysisId, userId });
    if (!analysis)
        throw new ApiError_1.ApiError(404, "RESUME_NOT_FOUND", "Resume report was not found.");
    await Promise.all([
        JobMatch_model_1.JobMatch.deleteMany({ resumeId: analysisId, userId }),
        (await import("../models/ShareLink.model.js")).ShareLink.deleteMany({ reportId: analysisId, userId }),
    ]);
}
async function extractResumeText(fileBuffer, fileType) {
    try {
        let text;
        if (fileType === "pdf") {
            const parsed = await (0, pdf_parse_1.default)(fileBuffer);
            text = parsed.text;
        }
        else {
            const parsed = await mammoth_1.default.extractRawText({ buffer: fileBuffer });
            text = parsed.value;
        }
        const normalized = text.replace(/\u0000/g, "").replace(/\r\n?/g, "\n").trim();
        if (normalized.length < 20) {
            throw new ApiError_1.ApiError(422, "DOCUMENT_TEXT_EMPTY", "Could not extract enough readable text from this resume.");
        }
        if (normalized.length > 40000) {
            throw new ApiError_1.ApiError(413, "DOCUMENT_TOO_LONG", "The extracted resume text exceeds the 40,000 character limit.");
        }
        return normalized;
    }
    catch (error) {
        if (error instanceof ApiError_1.ApiError)
            throw error;
        throw new ApiError_1.ApiError(422, "DOCUMENT_PARSE_FAILED", "Could not read this PDF or DOCX resume.");
    }
}
function getValidatedFileType(file) {
    const extension = node_path_1.default.extname(file.originalname).toLowerCase();
    if (!file.buffer.length || file.size !== file.buffer.length) {
        throw new ApiError_1.ApiError(400, "INVALID_FILE", "The uploaded file is empty or invalid.");
    }
    if (file.size > env_1.env.MAX_UPLOAD_BYTES) {
        throw new ApiError_1.ApiError(413, "FILE_TOO_LARGE", "Resume exceeds the 5 MB upload limit.");
    }
    if (extension === ".pdf" && file.mimetype === "application/pdf") {
        if (file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
            throw new ApiError_1.ApiError(400, "INVALID_FILE", "The file content does not match a valid PDF.");
        }
        return "pdf";
    }
    if (extension === ".docx" &&
        file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        if (file.buffer[0] !== 0x50 || file.buffer[1] !== 0x4b) {
            throw new ApiError_1.ApiError(400, "INVALID_FILE", "The file content does not match a valid DOCX document.");
        }
        return "docx";
    }
    throw new ApiError_1.ApiError(400, "INVALID_FILE_TYPE", "Upload a PDF or DOCX resume.");
}
function safeFileName(originalname) {
    const name = originalname
        .replace(/[\\/\u0000-\u001f\u007f]/g, "_")
        .trim()
        .slice(-255);
    return name || "resume";
}
function toQuickReport(report) {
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
        weakActionVerbs: report.weakVerbs.map((item) => `"${item.weakPhrase}" → try ${item.betterVerbs.slice(0, 2).join(" / ")}`),
        formattingIssues: formatChecks,
        missingAchievements: report.missingAchievements.map((item) => `${item.section}: ${item.suggestedMetric}`),
        generalSuggestions: [
            ...report.summaryAnalysis.recommendations,
            ...report.experienceAnalysis.recommendations.slice(0, 1),
        ],
        fullReportDraft: report,
        isDemoData: false,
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
async function createSnapshotMatch(resumeText, resumeId, jobTitle, jobDescription, id = new mongoose_1.Types.ObjectId().toString()) {
    const result = await (0, aiAnalysis_service_1.analyzeJobMatchWithAi)(resumeText, jobTitle, jobDescription);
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
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
//# sourceMappingURL=resume.service.js.map