import { model, models, Schema, Types } from "mongoose";
import { PublicSharePreview } from "../types/resume.types";

export interface ShareLinkRecord {
  userId?: Types.ObjectId;
  reportId?: Types.ObjectId;
  sourceScanTokenHash?: string;
  tokenHash: string;
  revokeTokenHash: string;
  preview: PublicSharePreview;
  expiresAt: Date;
  createdAt: Date;
}

const shareLinkSchema = new Schema<ShareLinkRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    reportId: { type: Schema.Types.ObjectId, ref: "ResumeAnalysis" },
    sourceScanTokenHash: { type: String },
    tokenHash: { type: String, required: true, unique: true },
    revokeTokenHash: { type: String, required: true },
    preview: { type: Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

shareLinkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
shareLinkSchema.index({ userId: 1, createdAt: -1 });
shareLinkSchema.index({ sourceScanTokenHash: 1 });

export const ShareLink = models.ShareLink ?? model<ShareLinkRecord>("ShareLink", shareLinkSchema);
