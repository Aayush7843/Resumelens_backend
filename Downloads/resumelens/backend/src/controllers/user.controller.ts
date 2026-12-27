import { Request, Response } from "express";
import { getUserProfile, updatePassword, updateUserProfile } from "../services/auth.service";
import { authenticatedUserId } from "../middleware/auth.middleware";
import { passwordUpdateSchema, profileUpdateSchema, validateBody } from "../validators/auth.validator";

export async function getProfile(request: Request, response: Response): Promise<void> {
  response.status(200).json(await getProfileWithStats(authenticatedUserId(request)));
}

export async function putProfile(request: Request, response: Response): Promise<void> {
  const update = validateBody(profileUpdateSchema, request.body);
  const userId = authenticatedUserId(request);
  await updateUserProfile(userId, update);
  response.status(200).json(await getProfileWithStats(userId));
}

export async function putPassword(request: Request, response: Response): Promise<void> {
  const input = validateBody(passwordUpdateSchema, request.body);
  await updatePassword(authenticatedUserId(request), input.currentPassword, input.newPassword);
  response.status(200).json({ updated: true });
}

export async function profileStats(request: Request, response: Response): Promise<void> {
  response.status(200).json(await getProfileWithStats(authenticatedUserId(request)));
}

export async function getProfileWithStats(userId: ReturnType<typeof authenticatedUserId>) {
  const { ResumeAnalysis } = await import("../models/ResumeAnalysis.model.js");
  const [results] = await ResumeAnalysis.aggregate<{
    totalResumes: number;
    averageScore: number;
    latestAtsScore: number | null;
  }>([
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
    ...(await getUserProfile(userId)),
    totalResumes: results?.totalResumes ?? 0,
    averageResumeScore: Math.round(results?.averageScore ?? 0),
    latestAtsScore: results?.latestAtsScore ?? null,
  };
}

