import { Request, Response } from "express";
import { authenticatedUserId } from "../middleware/auth.middleware";
import { ResumeAnalysis } from "../models/ResumeAnalysis.model";
import { JobMatch } from "../models/JobMatch.model";

export async function getStats(request: Request, response: Response): Promise<void> {
  const userId = authenticatedUserId(request);
  const [summary, latestAnalyses, jobMatchCount] = await Promise.all([
    ResumeAnalysis.aggregate<{
      totalResumes: number;
      averageScore: number;
      latestOverallScore: number | null;
      latestAtsScore: number | null;
    }>([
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
    ResumeAnalysis.find({ userId }).sort({ analyzedAt: -1 }).limit(5).lean(),
    JobMatch.countDocuments({ userId }),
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
      isDemoData: false as const,
    })),
  });
}

export async function getRecentActivity(request: Request, response: Response): Promise<void> {
  const userId = authenticatedUserId(request);
  const [analyses, matches] = await Promise.all([
    ResumeAnalysis.find({ userId }).sort({ analyzedAt: -1 }).limit(10).lean(),
    JobMatch.find({ userId }).sort({ analyzedAt: -1 }).limit(10).lean(),
  ]);
  const events = [
    ...analyses.map((analysis) => ({
      id: String(analysis._id),
      type: "resume-analysis" as const,
      title: `Analyzed ${analysis.fileName}`,
      score: analysis.overallScore,
      createdAt: analysis.analyzedAt.toISOString(),
    })),
    ...matches.map((match) => ({
      id: String(match._id),
      type: "job-match" as const,
      title: `Matched ${match.jobTitle}`,
      score: match.result.matchPercentage,
      createdAt: match.analyzedAt.toISOString(),
    })),
  ];
  response.status(200).json(events.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10));
}
