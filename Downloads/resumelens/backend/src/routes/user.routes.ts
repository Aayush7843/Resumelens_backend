import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import * as authController from "../controllers/auth.controller";

const router = Router();

router.use(requireAuth);
router.get("/profile", asyncHandler(userController.getProfile));
router.put("/profile", asyncHandler(userController.putProfile));
router.put("/password", asyncHandler(userController.putPassword));
router.get("/profile/stats", asyncHandler(userController.profileStats));
router.delete("/account", asyncHandler(authController.deleteAccount));

export default router;
