import { RequestHandler, Router } from "express";
import rateLimit from "express-rate-limit";
import * as resumeController from "../controllers/resume.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { resumeUpload } from "../middleware/upload.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import * as jobMatchController from "../controllers/jobMatch.controller";

const router = Router();
const quickScanLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});
const handleUpload: RequestHandler = (request, response, next) => {
  resumeUpload.single("file")(request, response, (error?: unknown) => {
    if (error) {
      if (error instanceof Error && error.message === "Unexpected field") {
        next(new ApiError(400, "UPLOAD_ERROR", "Upload exactly one file using the 'file' field."));
        return;
      }
      next(error);
      return;
    }
    next();
  });
};

router.post("/upload", requireAuth, handleUpload, asyncHandler(resumeController.upload));
router.post("/quick-scan", quickScanLimiter, handleUpload, asyncHandler(resumeController.quickScan));
router.post("/analyze", requireAuth, asyncHandler(resumeController.analyze));
router.post("/job-match", requireAuth, asyncHandler(jobMatchController.create));
router.get("/history", requireAuth, asyncHandler(resumeController.history));
router.post("/:id/claim", requireAuth, asyncHandler(resumeController.claim));
router.get("/:id", requireAuth, asyncHandler(resumeController.getReport));
router.delete("/:id", requireAuth, asyncHandler(resumeController.removeReport));

export default router;
