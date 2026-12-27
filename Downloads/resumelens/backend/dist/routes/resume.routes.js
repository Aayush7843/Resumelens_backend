"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const resumeController = __importStar(require("../controllers/resume.controller"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const upload_middleware_1 = require("../middleware/upload.middleware");
const asyncHandler_1 = require("../utils/asyncHandler");
const ApiError_1 = require("../utils/ApiError");
const jobMatchController = __importStar(require("../controllers/jobMatch.controller"));
const router = (0, express_1.Router)();
const quickScanLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
});
const handleUpload = (request, response, next) => {
    upload_middleware_1.resumeUpload.single("file")(request, response, (error) => {
        if (error) {
            if (error instanceof Error && error.message === "Unexpected field") {
                next(new ApiError_1.ApiError(400, "UPLOAD_ERROR", "Upload exactly one file using the 'file' field."));
                return;
            }
            next(error);
            return;
        }
        next();
    });
};
router.post("/upload", auth_middleware_1.requireAuth, handleUpload, (0, asyncHandler_1.asyncHandler)(resumeController.upload));
router.post("/quick-scan", quickScanLimiter, handleUpload, (0, asyncHandler_1.asyncHandler)(resumeController.quickScan));
router.post("/analyze", auth_middleware_1.requireAuth, (0, asyncHandler_1.asyncHandler)(resumeController.analyze));
router.post("/job-match", auth_middleware_1.requireAuth, (0, asyncHandler_1.asyncHandler)(jobMatchController.create));
router.get("/history", auth_middleware_1.requireAuth, (0, asyncHandler_1.asyncHandler)(resumeController.history));
router.post("/:id/claim", auth_middleware_1.requireAuth, (0, asyncHandler_1.asyncHandler)(resumeController.claim));
router.get("/:id", auth_middleware_1.requireAuth, (0, asyncHandler_1.asyncHandler)(resumeController.getReport));
router.delete("/:id", auth_middleware_1.requireAuth, (0, asyncHandler_1.asyncHandler)(resumeController.removeReport));
exports.default = router;
//# sourceMappingURL=resume.routes.js.map