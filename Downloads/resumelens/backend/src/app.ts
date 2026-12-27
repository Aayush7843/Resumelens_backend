import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import jobMatchRoutes from "./routes/jobMatch.routes";
import resumeRoutes from "./routes/resume.routes";
import shareRoutes from "./routes/share.routes";
import userRoutes from "./routes/user.routes";
import { errorMiddleware } from "./middleware/error.middleware";
import { ApiError } from "./utils/ApiError";
import { env } from "./config/env";
import mongoose from "mongoose";

const app = express();
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.FRONTEND_URLS.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new ApiError(403, "CORS_ORIGIN_DENIED", "This origin is not allowed."));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Share-Revoke-Token"],
    exposedHeaders: ["X-Total-Count", "X-Page", "X-Page-Size"],
    credentials: true,
  })
);
app.use(express.json({ limit: "64kb" }));
app.use(apiLimiter);
app.use(rejectMongoOperators);

app.get("/api/health", (_request, response) => {
  const ready = mongoose.connection.readyState === 1;
  response.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "unavailable",
    database: ready ? "connected" : "disconnected",
    aiConfigured: Boolean(env.AI_API_KEY),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/job-match", jobMatchRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((_request, _response, next) => {
  next(new ApiError(404, "ROUTE_NOT_FOUND", "API route was not found."));
});
app.use(errorMiddleware);

function rejectMongoOperators(request: Request, _response: Response, next: NextFunction): void {
  if (containsMongoOperator(request.body) || containsMongoOperator(request.query)) {
    next(new ApiError(400, "INVALID_INPUT", "Request contains unsupported query operators."));
    return;
  }
  next();
}

function containsMongoOperator(value: unknown, seen = new WeakSet<object>()): boolean {
  if (Array.isArray(value)) return value.some((entry) => containsMongoOperator(entry, seen));
  if (typeof value !== "object" || value === null) return false;
  if (seen.has(value)) return false;
  seen.add(value);
  return Object.entries(value).some(
    ([key, nested]) =>
      key.startsWith("$") ||
      key.includes(".") ||
      containsMongoOperator(nested, seen)
  );
}

export default app;
