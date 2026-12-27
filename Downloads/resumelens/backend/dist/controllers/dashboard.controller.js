"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = getStats;
exports.getRecentActivity = getRecentActivity;
const auth_middleware_1 = require("../middleware/auth.middleware");
const ResumeAnalysis_model_1 = require("../models/ResumeAnalysis.model");
const JobMatch_model_1 = require("../models/JobMatch.model");
async function getStats(request, response) {
    const userId = (0, auth_middleware_1.authenticatedUserId)(request);
    const [summary, latestAnalyses, jobMatchCount] = await Promise.all([
        ResumeAnalysis_model_1.ResumeAnalysis.aggregate([
            { $match: { userId } },
            { $sort: { analyzedAt: -1 } },
            {
                $group: {
                    _id: null,
                    totalResumes: { $sum: 1 },
                    averageScore: { $avg: "$overallScore" },
                    latestOverallScore: { $first: "$overallScore" },
                    latestAtsScore: { $first: "$atsScore" },
                },
            },
        ]),
        ResumeAnalysis_model_1.ResumeAnalysis.find({ userId }).sort({ analyzedAt: -1 }).limit(5).lean(),
        JobMatch_model_1.JobMatch.countDocuments({ userId }),
    ]);
    const result = summary[0];
    response.status(200).json({
        totalResumes: result?.totalResumes ?? 0,
        latestOverallScore: result?.latestOverallScore ?? null,
        latestAtsScore: result?.latestAtsScore ?? null,
        averageResumeScore: Math.round(result?.averageScore ?? 0),
        totalJobMatches: jobMatchCount,
        recentAnalyses: latestAnalyses.map((analysis) => ({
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
    });
}
async function getRecentActivity(request, response) {
    const userId = (0, auth_middleware_1.authenticatedUserId)(request);
    const [analyses, matches] = await Promise.all([
        ResumeAnalysis_model_1.ResumeAnalysis.find({ userId }).sort({ analyzedAt: -1 }).limit(10).lean(),
        JobMatch_model_1.JobMatch.find({ userId }).sort({ analyzedAt: -1 }).limit(10).lean(),
    ]);
    const events = [
        ...analyses.map((analysis) => ({
            id: String(analysis._id),
            type: "resume-analysis",
            title: `Analyzed ${analysis.fileName}`,
            score: analysis.overallScore,
            createdAt: analysis.analyzedAt.toISOString(),
        })),
        ...matches.map((match) => ({
            id: String(match._id),
            type: "job-match",
            title: `Matched ${match.jobTitle}`,
            score: match.result.matchPercentage,
            createdAt: match.analyzedAt.toISOString(),
        })),
    ];
    response.status(200).json(events.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10));
}
//# sourceMappingURL=dashboard.controller.js.map