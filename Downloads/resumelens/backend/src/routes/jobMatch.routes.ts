import { Router } from "express";
import * as jobMatchController from "../controllers/jobMatch.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(requireAuth);
router.post("/", asyncHandler(jobMatchController.create));
router.get("/history", asyncHandler(jobMatchController.history));
router.get("/:id", asyncHandler(jobMatchController.get));
router.delete("/:id", asyncHandler(jobMatchController.remove));

export default router;
