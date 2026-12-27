
import mongoose from "mongoose";
import { setServers } from "node:dns";
import { EmailOtpVerification } from "../models/EmailOtpVerification.model";
import { env } from "./env";

// Force Node.js to use reliable DNS servers for MongoDB SRV lookup
setServers(["8.8.8.8", "1.1.1.1"]);

mongoose.set("strictQuery", true);

export async function connectDatabase(): Promise<void> {
  mongoose.connection.on("connected", () => {
    console.info("MongoDB connected");
  });

  mongoose.connection.on("error", (error: Error) => {
    console.error("MongoDB connection error:", error.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });

  await mongoose.connect(env.MONGODB_URI, {
    autoIndex: env.NODE_ENV !== "production",
    serverSelectionTimeoutMS: 15000,
  });

  await EmailOtpVerification.createIndexes();

  console.info("MongoDB indexes ready");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
