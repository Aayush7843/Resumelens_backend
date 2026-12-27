import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { verifyAccessToken } from "../utils/jwt";
import { ApiError } from "../utils/ApiError";

export function requireAuth(request: Request, _response: Response, next: NextFunction): void {
  const authorization = request.header("authorization");
  const bearerToken = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  const token = bearerToken || getCookieToken(request.header("cookie") ?? "");
  const payload = token ? verifyAccessToken(token) : null;

  if (!payload || !mongoose.isValidObjectId(payload.sub)) {
    next(new ApiError(401, "UNAUTHORIZED", "A valid authentication token is required."));
    return;
  }

  function getCookieToken(cookieHeader: string): string {
    const authCookie = cookieHeader
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("resumelens_auth="));
    return authCookie ? decodeURIComponent(authCookie.slice("resumelens_auth=".length)) : "";
  }

  request.auth = {
    ...payload,
    userId: new mongoose.Types.ObjectId(payload.sub),
  };
  next();
}

export function optionalAuth(request: Request, _response: Response, next: NextFunction): void {
  const authorization = request.header("authorization");
  if (!authorization) {
    next();
    return;
  }
  requireAuth(request, _response, next);
}

export function authenticatedUserId(request: Request): mongoose.Types.ObjectId {
  if (!request.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "A valid authentication token is required.");
  }
  return request.auth.userId;
}
