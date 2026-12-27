import { model, models, Schema, Types } from "mongoose";
import { ResumeFileFormat } from "../types/resume.types";

export interface ResumeUploadRecord {
  userId: Types.ObjectId;
  fileName: string;
  fileType: ResumeFileFormat;
  fileSizeBytes: number;
  fileData: Buffer;
  expiresAt: Date;
  createdAt: Date;
}

const resumeUploadSchema = new Schema<ResumeUploadRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true, maxlength: 255 },
    fileType: { type: String, enum: ["pdf", "docx"], required: true },
    fileSizeBytes: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
    fileData: { type: Buffer, required: true, select: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

resumeUploadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
resumeUploadSchema.index({ userId: 1, createdAt: -1 });

export const ResumeUpload = models.ResumeUpload ?? model<ResumeUploadRecord>("ResumeUpload", resumeUploadSchema);
