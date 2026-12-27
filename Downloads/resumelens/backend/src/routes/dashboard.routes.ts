import { Router } from "express";
import { getRecentActivity, getStats } from "../controllers/dashboard.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(requireAuth);
router.get("/stats", asyncHandler(getStats));
router.get("/recent-activity", asyncHandler(getRecentActivity));

export default router;
