import { model, models, Schema } from "mongoose";
import { StoredJobMatch } from "../types/resume.types";

const jobMatchSchema = new Schema<StoredJobMatch>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "ResumeAnalysis", required: true },
    jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
    jobDescription: { type: String, required: true, select: false, maxlength: 20000 },
    result: { type: Schema.Types.Mixed, required: true },
    analyzedAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false }
);

jobMatchSchema.index({ userId: 1, analyzedAt: -1 });
jobMatchSchema.index({ resumeId: 1, userId: 1 });

export const JobMatch = models.JobMatch ?? model<StoredJobMatch>("JobMatch", jobMatchSchema);
