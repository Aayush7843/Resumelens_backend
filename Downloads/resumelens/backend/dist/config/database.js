"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = connectDatabase;
exports.disconnectDatabase = disconnectDatabase;
const mongoose_1 = __importDefault(require("mongoose"));
const EmailOtpVerification_model_1 = require("../models/EmailOtpVerification.model");
const env_1 = require("./env");
mongoose_1.default.set("strictQuery", true);
async function connectDatabase() {
    mongoose_1.default.connection.on("connected", () => {
        console.info("MongoDB connected");
    });
    mongoose_1.default.connection.on("error", (error) => {
        console.error("MongoDB connection error:", error.message);
    });
    mongoose_1.default.connection.on("disconnected", () => {
        console.warn("MongoDB disconnected");
    });
    await mongoose_1.default.connect(env_1.env.MONGODB_URI, {
        autoIndex: env_1.env.NODE_ENV !== "production",
        serverSelectionTimeoutMS: 10000,
    });
    await EmailOtpVerification_model_1.EmailOtpVerification.createIndexes();
}
async function disconnectDatabase() {
    await mongoose_1.default.disconnect();
}
//# sourceMappingURL=database.js.map