import { Types } from "mongoose";
import { ResumeAnalysis } from "../models/ResumeAnalysis.model";
import { JobMatch } from "../models/JobMatch.model";
import { JobMatchResult } from "../types/resume.types";
import { ApiError } from "../utils/ApiError";
import { analyzeJobMatchWithAi } from "./aiAnalysis.service";

export async function createJobMatch(
  userId: Types.ObjectId,
  resumeId: string,
  jobTitle: string,
  jobDescription: string
): Promise<JobMatchResult> {
  if (!Types.ObjectId.isValid(resumeId)) {
    throw new ApiError(400, "INVALID_RESUME_ID", "The selected resume identifier is invalid.");
  }

  const analysis = await ResumeAnalysis.findOne({
    _id: new Types.ObjectId(resumeId),
    userId,
  }).select("+resumeText");
  if (!analysis) {
    throw new ApiError(404, "RESUME_NOT_FOUND", "The selected resume was not found.");
  }

  const aiResult = await analyzeJobMatchWithAi(analysis.resumeText, jobTitle, jobDescription);
  const analyzedAt = new Date();
  const result: JobMatchResult = {
    id: new Types.ObjectId().toString(),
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

  const jobMatchId = new Types.ObjectId(result.id);
  await JobMatch.create({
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

export async function getJobMatch(userId: Types.ObjectId, id: string): Promise<JobMatchResult> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "INVALID_JOB_MATCH_ID", "The job match identifier is invalid.");
  }
  const match = await JobMatch.findOne({ _id: new Types.ObjectId(id), userId });
  if (!match) throw new ApiError(404, "JOB_MATCH_NOT_FOUND", "Job match was not found.");
  return match.result;
}
