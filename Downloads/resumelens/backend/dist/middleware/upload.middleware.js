"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resumeUpload = void 0;
const multer_1 = __importDefault(require("multer"));
const node_path_1 = __importDefault(require("node:path"));
const env_1 = require("../config/env");
const ApiError_1 = require("../utils/ApiError");
const allowedTypes = new Map([
    [".pdf", "application/pdf"],
    [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
]);
exports.resumeUpload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: env_1.env.MAX_UPLOAD_BYTES, files: 1 },
    fileFilter: (_request, file, callback) => {
        const extension = node_path_1.default.extname(file.originalname).toLowerCase();
        const expectedMime = allowedTypes.get(extension);
        if (!expectedMime || file.mimetype !== expectedMime) {
            callback(new ApiError_1.ApiError(400, "INVALID_FILE_TYPE", "Upload a PDF or DOCX resume."));
            return;
        }
        callback(null, true);
    },
});
//# sourceMappingURL=upload.middleware.js.map