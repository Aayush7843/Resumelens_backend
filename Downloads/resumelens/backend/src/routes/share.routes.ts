import { Router } from "express";
import * as shareController from "../controllers/share.controller";
import { optionalAuth } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.post("/", optionalAuth, asyncHandler(shareController.create));
router.get("/:id", asyncHandler(shareController.getPreview));
router.delete("/:id", optionalAuth, asyncHandler(shareController.revoke));

export default router;
