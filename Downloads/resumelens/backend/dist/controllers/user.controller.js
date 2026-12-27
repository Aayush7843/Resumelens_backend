"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
exports.putProfile = putProfile;
exports.putPassword = putPassword;
exports.profileStats = profileStats;
exports.getProfileWithStats = getProfileWithStats;
const auth_service_1 = require("../services/auth.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const auth_validator_1 = require("../validators/auth.validator");
async function getProfile(request, response) {
    response.status(200).json(await getProfileWithStats((0, auth_middleware_1.authenticatedUserId)(request)));
}
async function putProfile(request, response) {
    const update = (0, auth_validator_1.validateBody)(auth_validator_1.profileUpdateSchema, request.body);
    const userId = (0, auth_middleware_1.authenticatedUserId)(request);
    await (0, auth_service_1.updateUserProfile)(userId, update);
    response.status(200).json(await getProfileWithStats(userId));
}
async function putPassword(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.passwordUpdateSchema, request.body);
    await (0, auth_service_1.updatePassword)((0, auth_middleware_1.authenticatedUserId)(request), input.currentPassword, input.newPassword);
    response.status(200).json({ updated: true });
}
async function profileStats(request, response) {
    response.status(200).json(await getProfileWithStats((0, auth_middleware_1.authenticatedUserId)(request)));
}
async function getProfileWithStats(userId) {
    const { ResumeAnalysis } = await import("../models/ResumeAnalysis.model.js");
    const [results] = await ResumeAnalysis.aggregate([
        { $match: { userId } },
        { $sort: { analyzedAt: -1 } },
        {
            $group: {
                _id: null,
                totalResumes: { $sum: 1 },
                averageScore: { $avg: "$overallScore" },
                latestAtsScore: { $first: "$atsScore" },
            },
        },
    ]);
    return {
        ...(await (0, auth_service_1.getUserProfile)(userId)),
        totalResumes: results?.totalResumes ?? 0,
        averageResumeScore: Math.round(results?.averageScore ?? 0),
        latestAtsScore: results?.latestAtsScore ?? null,
    };
}
//# sourceMappingURL=user.controller.js.map