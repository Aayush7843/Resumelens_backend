import { Request, Response } from "express";
import {
  deleteUserAccount,
  loginUser,
  resendRegistrationOtp,
  registerUser,
  requestPasswordReset,
  resetUserPassword,
  verifyRegistrationOtp,
} from "../services/auth.service";
import { authenticatedUserId } from "../middleware/auth.middleware";
import {
  forgotPasswordSchema,
  loginSchema,
  resendOtpSchema,
  registerSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  validateBody,
} from "../validators/auth.validator";
import { getTokenLifetimeSeconds } from "../utils/jwt";
import { env } from "../config/env";
import { getProfileWithStats } from "./user.controller";

export async function register(request: Request, response: Response): Promise<void> {
  const input = validateBody(registerSchema, request.body);
  const verification = await registerUser(input);
  response.status(202).json(verification);
}

export async function verifyOtp(request: Request, response: Response): Promise<void> {
  const input = validateBody(verifyOtpSchema, request.body);
  const session = await verifyRegistrationOtp(input);
  setAuthCookie(response, session.token, true);
  response.status(201).json({ user: session.user, isDemoSession: false });
}

export async function resendOtp(request: Request, response: Response): Promise<void> {
  const input = validateBody(resendOtpSchema, request.body);
  response.status(200).json(await resendRegistrationOtp(input.email));
}

export async function login(request: Request, response: Response): Promise<void> {
  const input = validateBody(loginSchema, request.body);
  const session = await loginUser(input);
  setAuthCookie(response, session.token, input.rememberMe ?? true);
  response.status(200).json({ user: session.user, isDemoSession: false });
}

export async function logout(_request: Request, response: Response): Promise<void> {
  response.clearCookie("resumelens_auth", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });
  response.status(200).json({ ok: true });
}

export async function forgotPassword(request: Request, response: Response): Promise<void> {
  const input = validateBody(forgotPasswordSchema, request.body);
  response.status(200).json(await requestPasswordReset(input.email));
}

export async function resetPassword(request: Request, response: Response): Promise<void> {
  const input = validateBody(resetPasswordSchema, request.body);
  await resetUserPassword(input.token, input.password);
  response.status(200).json({ reset: true });
}

export async function me(request: Request, response: Response): Promise<void> {
  response.status(200).json(await getProfileWithStats(authenticatedUserId(request)));
}

export async function deleteAccount(request: Request, response: Response): Promise<void> {
  const userId = authenticatedUserId(request);
  await deleteUserAccount(userId);
  response.clearCookie("resumelens_auth", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });
  response.status(200).json({ deleted: true });
}

function setAuthCookie(response: Response, token: string, rememberMe: boolean): void {
  response.cookie("resumelens_auth", token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: getTokenLifetimeSeconds(rememberMe) * 1000,
  });
}
