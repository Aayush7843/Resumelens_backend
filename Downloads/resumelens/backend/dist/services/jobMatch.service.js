"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createJobMatch = createJobMatch;
exports.getJobMatch = getJobMatch;
const mongoose_1 = require("mongoose");
const ResumeAnalysis_model_1 = require("../models/ResumeAnalysis.model");
const JobMatch_model_1 = require("../models/JobMatch.model");
const ApiError_1 = require("../utils/ApiError");
const aiAnalysis_service_1 = require("./aiAnalysis.service");
async function createJobMatch(userId, resumeId, jobTitle, jobDescription) {
    if (!mongoose_1.Types.ObjectId.isValid(resumeId)) {
        throw new ApiError_1.ApiError(400, "INVALID_RESUME_ID", "The selected resume identifier is invalid.");
    }
    const analysis = await ResumeAnalysis_model_1.ResumeAnalysis.findOne({
        _id: new mongoose_1.Types.ObjectId(resumeId),
        userId,
    }).select("+resumeText");
    if (!analysis) {
        throw new ApiError_1.ApiError(404, "RESUME_NOT_FOUND", "The selected resume was not found.");
    }
    const aiResult = await (0, aiAnalysis_service_1.analyzeJobMatchWithAi)(analysis.resumeText, jobTitle, jobDescription);
    const analyzedAt = new Date();
    const result = {
        id: new mongoose_1.Types.ObjectId().toString(),
        resumeId: analysis._id.toString(),
        jobTitle,
        matchPercentage: aiResult.matchPercentage,
        matchedSkills: aiResult.matchedSkills,
        missingSkills: aiResult.missingSkills,
        partialMatches: aiResult.partialMatches,
        suggestions: aiResult.suggestions,
        relevantExperience: aiResult.relevantExperience,
        analyzedAt: analyzedAt.toISOString(),
        isDemoData: false,
    };
    const jobMatchId = new mongoose_1.Types.ObjectId(result.id);
    await JobMatch_model_1.JobMatch.create({
        _id: jobMatchId,
        userId,
        resumeId: analysis._id,
        jobTitle,
        jobDescription,
        result,
        analyzedAt,
    });
    return result;
}
async function getJobMatch(userId, id) {
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        throw new ApiError_1.ApiError(400, "INVALID_JOB_MATCH_ID", "The job match identifier is invalid.");
    }
    const match = await JobMatch_model_1.JobMatch.findOne({ _id: new mongoose_1.Types.ObjectId(id), userId });
    if (!match)
        throw new ApiError_1.ApiError(404, "JOB_MATCH_NOT_FOUND", "Job match was not found.");
    return match.result;
}
//# sourceMappingURL=jobMatch.service.js.map