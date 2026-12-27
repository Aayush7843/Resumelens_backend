"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const database_1 = require("./config/database");
const env_1 = require("./config/env");
let server;
let shuttingDown = false;
async function startServer() {
    await (0, database_1.connectDatabase)();
    server = app_1.default.listen(env_1.env.PORT, () => {
        console.info(`ResumeLens API listening on port ${env_1.env.PORT}`);
    });
}
async function shutdown(signal) {
    if (shuttingDown)
        return;
    shuttingDown = true;
    console.info(`${signal} received; shutting down gracefully.`);
    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server?.close((error) => (error ? reject(error) : resolve()));
            });
        }
        await (0, database_1.disconnectDatabase)();
        process.exitCode = 0;
    }
    catch (error) {
        console.error("Graceful shutdown failed:", error);
        process.exitCode = 1;
    }
}
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
void startServer().catch(async (error) => {
    console.error("ResumeLens API failed to start:", error);
    await (0, database_1.disconnectDatabase)().catch((disconnectError) => {
        console.error("MongoDB disconnect after startup failure failed:", disconnectError);
    });
    process.exitCode = 1;
});
//# sourceMappingURL=server.js.map