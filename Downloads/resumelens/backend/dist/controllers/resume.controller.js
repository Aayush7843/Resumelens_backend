"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = upload;
exports.quickScan = quickScan;
exports.analyze = analyze;
exports.claim = claim;
exports.history = history;
exports.getReport = getReport;
exports.removeReport = removeReport;
const auth_middleware_1 = require("../middleware/auth.middleware");
const resume_service_1 = require("../services/resume.service");
const resume_validator_1 = require("../validators/resume.validator");
const ApiError_1 = require("../utils/ApiError");
const zod_1 = require("zod");
const quickScanFormSchema = zod_1.z.object({
    targetRole: zod_1.z.string().trim().min(1).max(120).default("Software Engineer"),
    jobDescription: zod_1.z.string().trim().max(20000).optional(),
});
async function upload(request, response) {
    if (!request.file)
        throw new ApiError_1.ApiError(400, "FILE_REQUIRED", "Choose a PDF or DOCX resume to upload.");
    response.status(200).json(await (0, resume_service_1.saveUploadedResume)((0, auth_middleware_1.authenticatedUserId)(request), request.file));
}
async function quickScan(request, response) {
    if (!request.file)
        throw new ApiError_1.ApiError(400, "FILE_REQUIRED", "Choose a PDF or DOCX resume to scan.");
    const input = (0, resume_validator_1.parseRequest)(quickScanFormSchema, request.body);
    response.status(200).json(await (0, resume_service_1.createQuickScan)(request.file, input.targetRole || "Software Engineer", input.jobDescription));
}
async function analyze(request, response) {
    const input = (0, resume_validator_1.parseRequest)(resume_validator_1.analyzeRequestSchema, request.body);
    response.status(200).json(await (0, resume_service_1.analyzeUploadedResume)((0, auth_middleware_1.authenticatedUserId)(request), input));
}
async function claim(request, response) {
    response.status(200).json(await (0, resume_service_1.claimQuickScan)((0, auth_middleware_1.authenticatedUserId)(request), request.params.id));
}
async function history(request, response) {
    const page = parsePositiveInteger(request.query.page, 1, 100000);
    const limit = parsePositiveInteger(request.query.limit, 100, 100);
    const fileType = request.query.fileType;
    if (fileType && fileType !== "pdf" && fileType !== "docx") {
        throw new ApiError_1.ApiError(400, "VALIDATION_ERROR", "fileType must be pdf or docx.");
    }
    const sort = request.query.sort === "score" ? "score" : "date";
    const order = request.query.order === "asc" ? "asc" : "desc";
    const result = await (0, resume_service_1.getResumeHistory)((0, auth_middleware_1.authenticatedUserId)(request), {
        search: typeof request.query.search === "string" ? request.query.search : undefined,
        fileType: fileType === "pdf" || fileType === "docx" ? fileType : undefined,
        sort,
        order,
        page,
        limit,
    });
    response.setHeader("X-Total-Count", String(result.total));
    response.setHeader("X-Page", String(page));
    response.setHeader("X-Page-Size", String(limit));
    response.status(200).json(result.items);
}
async function getReport(request, response) {
    response.status(200).json(await (0, resume_service_1.getResumeReport)((0, auth_middleware_1.authenticatedUserId)(request), request.params.id));
}
async function removeReport(request, response) {
    await (0, resume_service_1.deleteResumeReport)((0, auth_middleware_1.authenticatedUserId)(request), request.params.id);
    response.status(200).json({ deleted: true });
}
function parsePositiveInteger(value, fallback, max) {
    if (value === undefined)
        return fallback;
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        throw new ApiError_1.ApiError(400, "VALIDATION_ERROR", "Pagination values must be positive integers.");
    }
    const parsed = Number(value);
    if (parsed < 1 || parsed > max) {
        throw new ApiError_1.ApiError(400, "VALIDATION_ERROR", `Pagination values must be between 1 and ${max}.`);
    }
    return parsed;
}
//# sourceMappingURL=resume.controller.js.map