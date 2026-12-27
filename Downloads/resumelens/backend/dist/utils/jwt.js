"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.getTokenLifetimeSeconds = getTokenLifetimeSeconds;
exports.verifyAccessToken = verifyAccessToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function expirySeconds(value) {
    const match = /^(\d+)([smhdw])$/i.exec(value);
    if (!match) {
        throw new Error("JWT_EXPIRES_IN must be a number followed by s, m, h, d, or w.");
    }
    const amount = Number(match[1]);
    const secondsPerUnit = {
        s: 1,
        m: 60,
        h: 60 * 60,
        d: 60 * 60 * 24,
        w: 60 * 60 * 24 * 7,
    };
    return amount * secondsPerUnit[match[2].toLowerCase()];
}
function signAccessToken(payload, rememberMe = true) {
    const maxAge = getTokenLifetimeSeconds(rememberMe);
    return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_SECRET, { expiresIn: maxAge });
}
function getTokenLifetimeSeconds(rememberMe = true) {
    return rememberMe ? expirySeconds(env_1.env.JWT_EXPIRES_IN) : 60 * 60 * 12;
}
function verifyAccessToken(token) {
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        if (typeof payload === "string" ||
            typeof payload.sub !== "string" ||
            typeof payload.email !== "string") {
            return null;
        }
        return { sub: payload.sub, email: payload.email };
    }
    catch {
        return null;
    }
}
//# sourceMappingURL=jwt.js.map