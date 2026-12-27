import http from "node:http";
import app from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";

let server: http.Server | undefined;
let shuttingDown = false;

async function startServer(): Promise<void> {
  await connectDatabase();
  server = app.listen(env.PORT, () => {
    console.info(`ResumeLens API listening on port ${env.PORT}`);
  });
}

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received; shutting down gracefully.`);

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await disconnectDatabase();
    process.exitCode = 0;
  } catch (error) {
    console.error("Graceful shutdown failed:", error);
    process.exitCode = 1;
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

void startServer().catch(async (error: unknown) => {
  console.error("ResumeLens API failed to start:", error);
  await disconnectDatabase().catch((disconnectError: unknown) => {
    console.error("MongoDB disconnect after startup failure failed:", disconnectError);
  });
  process.exitCode = 1;
});
