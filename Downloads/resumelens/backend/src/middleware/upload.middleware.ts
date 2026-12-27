import multer from "multer";
import path from "node:path";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const allowedTypes = new Map<string, string>([
  [".pdf", "application/pdf"],
  [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
]);

export const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const expectedMime = allowedTypes.get(extension);
    if (!expectedMime || file.mimetype !== expectedMime) {
      callback(new ApiError(400, "INVALID_FILE_TYPE", "Upload a PDF or DOCX resume."));
      return;
    }
    callback(null, true);
  },
});
