"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const multer_1 = __importDefault(require("multer"));
const mongoose_1 = __importDefault(require("mongoose"));
const zod_1 = require("zod");
const ApiError_1 = require("../utils/ApiError");
const errorMiddleware = (error, _request, response, _next) => {
    void _next;
    if (error instanceof ApiError_1.ApiError) {
        response.status(error.status).json({
            status: error.status,
            code: error.code,
            message: error.message,
            ...(error.details ? { details: error.details } : {}),
        });
        return;
    }
    if (error instanceof multer_1.default.MulterError) {
        const tooLarge = error.code === "LIMIT_FILE_SIZE";
        const status = tooLarge ? 413 : 400;
        response.status(status).json({
            status,
            code: tooLarge ? "FILE_TOO_LARGE" : "UPLOAD_ERROR",
            message: tooLarge ? "Resume exceeds the 5 MB upload limit." : error.message,
        });
        return;
    }
    if (error instanceof zod_1.ZodError) {
        response.status(400).json({
            status: 400,
            code: "VALIDATION_ERROR",
            message: "Request validation failed.",
        });
        return;
    }
    if (error instanceof mongoose_1.default.Error.ValidationError) {
        response.status(400).json({
            status: 400,
            code: "VALIDATION_ERROR",
            message: "The submitted data did not pass database validation.",
        });
        return;
    }
    if (isDuplicateKeyError(error)) {
        response.status(409).json({
            status: 409,
            code: "DUPLICATE_RESOURCE",
            message: "A record with the provided unique value already exists.",
        });
        return;
    }
    if (error instanceof Error && error.name === "CastError") {
        response.status(400).json({
            status: 400,
            code: "INVALID_IDENTIFIER",
            message: "The requested identifier is invalid.",
        });
        return;
    }
    console.error("Unhandled API error:", error);
    response.status(500).json({
        status: 500,
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected server error occurred.",
    });
};
exports.errorMiddleware = errorMiddleware;
function isDuplicateKeyError(error) {
    return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
//# sourceMappingURL=error.middleware.js.map