"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const helmet_1 = __importDefault(require("helmet"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const jobMatch_routes_1 = __importDefault(require("./routes/jobMatch.routes"));
const resume_routes_1 = __importDefault(require("./routes/resume.routes"));
const share_routes_1 = __importDefault(require("./routes/share.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
const ApiError_1 = require("./utils/ApiError");
const env_1 = require("./config/env");
const mongoose_1 = __importDefault(require("mongoose"));
const app = (0, express_1.default)();
const apiLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
});
app.disable("x-powered-by");
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin || env_1.env.FRONTEND_URLS.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new ApiError_1.ApiError(403, "CORS_ORIGIN_DENIED", "This origin is not allowed."));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Share-Revoke-Token"],
    exposedHeaders: ["X-Total-Count", "X-Page", "X-Page-Size"],
    credentials: true,
}));
app.use(express_1.default.json({ limit: "64kb" }));
app.use(apiLimiter);
app.use(rejectMongoOperators);
app.get("/api/health", (_request, response) => {
    const ready = mongoose_1.default.connection.readyState === 1;
    response.status(ready ? 200 : 503).json({
        status: ready ? "ok" : "unavailable",
        database: ready ? "connected" : "disconnected",
        aiConfigured: Boolean(env_1.env.AI_API_KEY),
    });
});
app.use("/api/auth", auth_routes_1.default);
app.use("/api/user", user_routes_1.default);
app.use("/api/resume", resume_routes_1.default);
app.use("/api/job-match", jobMatch_routes_1.default);
app.use("/api/share", share_routes_1.default);
app.use("/api/dashboard", dashboard_routes_1.default);
app.use((_request, _response, next) => {
    next(new ApiError_1.ApiError(404, "ROUTE_NOT_FOUND", "API route was not found."));
});
app.use(error_middleware_1.errorMiddleware);
function rejectMongoOperators(request, _response, next) {
    if (containsMongoOperator(request.body) || containsMongoOperator(request.query)) {
        next(new ApiError_1.ApiError(400, "INVALID_INPUT", "Request contains unsupported query operators."));
        return;
    }
    next();
}
function containsMongoOperator(value, seen = new WeakSet()) {
    if (Array.isArray(value))
        return value.some((entry) => containsMongoOperator(entry, seen));
    if (typeof value !== "object" || value === null)
        return false;
    if (seen.has(value))
        return false;
    seen.add(value);
    return Object.entries(value).some(([key, nested]) => key.startsWith("$") ||
        key.includes(".") ||
        containsMongoOperator(nested, seen));
}
exports.default = app;
//# sourceMappingURL=app.js.map