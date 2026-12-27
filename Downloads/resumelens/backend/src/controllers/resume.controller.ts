import { Request, Response } from "express";
import { authenticatedUserId } from "../middleware/auth.middleware";
import {
  analyzeUploadedResume,
  claimQuickScan,
  createQuickScan,
  deleteResumeReport,
  getResumeHistory,
  getResumeReport,
  saveUploadedResume,
} from "../services/resume.service";
import { parseRequest, analyzeRequestSchema } from "../validators/resume.validator";
import { ApiError } from "../utils/ApiError";
import { z } from "zod";

const quickScanFormSchema = z.object({
  targetRole: z.string().trim().min(1).max(120).default("Software Engineer"),
  jobDescription: z.string().trim().max(20000).optional(),
});

export async function upload(request: Request, response: Response): Promise<void> {
  if (!request.file) throw new ApiError(400, "FILE_REQUIRED", "Choose a PDF or DOCX resume to upload.");
  response.status(200).json(await saveUploadedResume(authenticatedUserId(request), request.file));
}

export async function quickScan(request: Request, response: Response): Promise<void> {
  if (!request.file) throw new ApiError(400, "FILE_REQUIRED", "Choose a PDF or DOCX resume to scan.");
  const input = parseRequest(quickScanFormSchema, request.body);
  response.status(200).json(
    await createQuickScan(request.file, input.targetRole || "Software Engineer", input.jobDescription)
  );
}

export async function analyze(request: Request, response: Response): Promise<void> {
  const input = parseRequest(analyzeRequestSchema, request.body);
  response.status(200).json(await analyzeUploadedResume(authenticatedUserId(request), input));
}

export async function claim(request: Request, response: Response): Promise<void> {
  response.status(200).json(
    await claimQuickScan(authenticatedUserId(request), request.params.id)
  );
}

export async function history(request: Request, response: Response): Promise<void> {
  const page = parsePositiveInteger(request.query.page, 1, 100000);
  const limit = parsePositiveInteger(request.query.limit, 100, 100);
  const fileType = request.query.fileType;
  if (fileType && fileType !== "pdf" && fileType !== "docx") {
    throw new ApiError(400, "VALIDATION_ERROR", "fileType must be pdf or docx.");
  }
  const sort = request.query.sort === "score" ? "score" : "date";
  const order = request.query.order === "asc" ? "asc" : "desc";
  const result = await getResumeHistory(authenticatedUserId(request), {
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

export async function getReport(request: Request, response: Response): Promise<void> {
  response.status(200).json(await getResumeReport(authenticatedUserId(request), request.params.id));
}

export async function removeReport(request: Request, response: Response): Promise<void> {
  await deleteResumeReport(authenticatedUserId(request), request.params.id);
  response.status(200).json({ deleted: true });
}

function parsePositiveInteger(
  value: unknown,
  fallback: number,
  max: number
): number {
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

