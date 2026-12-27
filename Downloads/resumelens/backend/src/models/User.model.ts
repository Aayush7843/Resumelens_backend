import { model, models, Schema } from "mongoose";
import { ExperienceLevel, UserRecord } from "../types/user.types";

const userSchema = new Schema<UserRecord>(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    emailVerified: { type: Boolean, default: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, default: "", maxlength: 40 },
    location: { type: String, default: "", maxlength: 160 },
    bio: { type: String, default: "", maxlength: 1200 },
    profileImage: { type: String, default: "", maxlength: 2048 },
    targetRole: { type: String, default: "Software Engineer", trim: true, maxlength: 120 },
    experienceLevel: {
      type: String,
      enum: ["student", "entry", "mid", "senior"] satisfies ExperienceLevel[],
      default: "student",
    },
    institutionOrCompany: { type: String, default: "", maxlength: 160 },
    skills: { type: [String], default: [], validate: (items: string[]) => items.length <= 100 },
  },
  { timestamps: true, versionKey: false }
);

userSchema.index({ email: 1 }, { unique: true });

export const User = models.User ?? model<UserRecord>("User", userSchema);
