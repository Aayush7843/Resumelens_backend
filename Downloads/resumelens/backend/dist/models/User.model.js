"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = require("mongoose");
const userSchema = new mongoose_1.Schema({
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
        enum: ["student", "entry", "mid", "senior"],
        default: "student",
    },
    institutionOrCompany: { type: String, default: "", maxlength: 160 },
    skills: { type: [String], default: [], validate: (items) => items.length <= 100 },
}, { timestamps: true, versionKey: false });
userSchema.index({ email: 1 }, { unique: true });
exports.User = mongoose_1.models.User ?? (0, mongoose_1.model)("User", userSchema);
//# sourceMappingURL=User.model.js.map