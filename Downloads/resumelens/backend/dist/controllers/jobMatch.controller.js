"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.create = create;
exports.history = history;
exports.get = get;
exports.remove = remove;
const mongoose_1 = require("mongoose");
const auth_middleware_1 = require("../middleware/auth.middleware");
const JobMatch_model_1 = require("../models/JobMatch.model");
const jobMatch_service_1 = require("../services/jobMatch.service");
const resume_validator_1 = require("../validators/resume.validator");
const ApiError_1 = require("../utils/ApiError");
async function create(request, response) {
    const input = (0, resume_validator_1.parseRequest)(resume_validator_1.jobMatchRequestSchema, request.body);
    response.status(200).json(await (0, jobMatch_service_1.createJobMatch)((0, auth_middleware_1.authenticatedUserId)(request), input.resumeId, input.jobTitle, input.jobDescription));
}
async function history(request, response) {
    const page = parsePage(request.query.page, 1);
    const pageSize = parsePage(request.query.limit, 20, 100);
    const userId = (0, auth_middleware_1.authenticatedUserId)(request);
    const [matches, total] = await Promise.all([
        JobMatch_model_1.JobMatch.find({ userId })
            .sort({ analyzedAt: -1 })
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .lean(),
        JobMatch_model_1.JobMatch.countDocuments({ userId }),
    ]);
    response.setHeader("X-Total-Count", String(total));
    response.status(200).json(matches.map((match) => match.result));
}
async function get(request, response) {
    response.status(200).json(await (0, jobMatch_service_1.getJobMatch)((0, auth_middleware_1.authenticatedUserId)(request), request.params.id));
}
async function remove(request, response) {
    if (!mongoose_1.Types.ObjectId.isValid(request.params.id)) {
        throw new ApiError_1.ApiError(400, "INVALID_JOB_MATCH_ID", "The job match identifier is invalid.");
    }
    const match = await JobMatch_model_1.JobMatch.findOneAndDelete({
        _id: new mongoose_1.Types.ObjectId(request.params.id),
        userId: (0, auth_middleware_1.authenticatedUserId)(request),
    });
    if (!match)
        throw new ApiError_1.ApiError(404, "JOB_MATCH_NOT_FOUND", "Job match was not found.");
    response.status(200).json({ deleted: true });
}
function parsePage(value, fallback, max = 100000) {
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
//# sourceMappingURL=jobMatch.controller.js.map