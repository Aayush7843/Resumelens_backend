import { Request, Response } from "express";
import { Types } from "mongoose";
import { authenticatedUserId } from "../middleware/auth.middleware";
import { JobMatch } from "../models/JobMatch.model";
import { createJobMatch, getJobMatch } from "../services/jobMatch.service";
import { parseRequest, jobMatchRequestSchema } from "../validators/resume.validator";
import { ApiError } from "../utils/ApiError";

export async function create(request: Request, response: Response): Promise<void> {
  const input = parseRequest(jobMatchRequestSchema, request.body);
  response.status(200).json(
    await createJobMatch(
      authenticatedUserId(request),
      input.resumeId,
      input.jobTitle,
      input.jobDescription
    )
  );
}

export async function history(request: Request, response: Response): Promise<void> {
  const page = parsePage(request.query.page, 1);
  const pageSize = parsePage(request.query.limit, 20, 100);
  const userId = authenticatedUserId(request);
  const [matches, total] = await Promise.all([
    JobMatch.find({ userId })
      .sort({ analyzedAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    JobMatch.countDocuments({ userId }),
  ]);
  response.setHeader("X-Total-Count", String(total));
  response.status(200).json(matches.map((match) => match.result));
}

export async function get(request: Request, response: Response): Promise<void> {
  response.status(200).json(await getJobMatch(authenticatedUserId(request), request.params.id));
}

export async function remove(request: Request, response: Response): Promise<void> {
  if (!Types.ObjectId.isValid(request.params.id)) {
    throw new ApiError(400, "INVALID_JOB_MATCH_ID", "The job match identifier is invalid.");
  }
  const match = await JobMatch.findOneAndDelete({
    _id: new Types.ObjectId(request.params.id),
    userId: authenticatedUserId(request),
  });
  if (!match) throw new ApiError(404, "JOB_MATCH_NOT_FOUND", "Job match was not found.");
  response.status(200).json({ deleted: true });
}

function parsePage(value: unknown, fallback: number, max = 100000): number {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Pagination values must be positive integers.");
  }
  const parsed = Number(value);
  if (parsed < 1 || parsed > max) {
    throw new ApiError(400, "VALIDATION_ERROR", `Pagination values must be between 1 and ${max}.`);
  }
  return parsed;
}
