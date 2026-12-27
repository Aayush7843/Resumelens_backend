import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as authController from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});
const recoveryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});
const otpRequestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

router.post("/register", otpRequestLimiter, asyncHandler(authController.register));
router.post("/verify-otp", authAttemptLimiter, asyncHandler(authController.verifyOtp));
router.post("/resend-otp", otpRequestLimiter, asyncHandler(authController.resendOtp));
router.post("/login", authAttemptLimiter, asyncHandler(authController.login));
router.post("/logout", asyncHandler(authController.logout));
router.post("/forgot-password", recoveryLimiter, asyncHandler(authController.forgotPassword));
router.post("/reset-password", recoveryLimiter, asyncHandler(authController.resetPassword));
router.get("/me", requireAuth, asyncHandler(authController.me));

export default router;
