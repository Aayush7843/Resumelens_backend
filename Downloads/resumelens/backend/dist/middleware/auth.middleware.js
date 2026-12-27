"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
exports.authenticatedUserId = authenticatedUserId;
const mongoose_1 = __importDefault(require("mongoose"));
const jwt_1 = require("../utils/jwt");
const ApiError_1 = require("../utils/ApiError");
function requireAuth(request, _response, next) {
    const authorization = request.header("authorization");
    const bearerToken = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    const token = bearerToken || getCookieToken(request.header("cookie") ?? "");
    const payload = token ? (0, jwt_1.verifyAccessToken)(token) : null;
    if (!payload || !mongoose_1.default.isValidObjectId(payload.sub)) {
        next(new ApiError_1.ApiError(401, "UNAUTHORIZED", "A valid authentication token is required."));
        return;
    }
    function getCookieToken(cookieHeader) {
        const authCookie = cookieHeader
            .split(";")
            .map((item) => item.trim())
            .find((item) => item.startsWith("resumelens_auth="));
        return authCookie ? decodeURIComponent(authCookie.slice("resumelens_auth=".length)) : "";
    }
    request.auth = {
        ...payload,
        userId: new mongoose_1.default.Types.ObjectId(payload.sub),
    };
    next();
}
function optionalAuth(request, _response, next) {
    const authorization = request.header("authorization");
    if (!authorization) {
        next();
        return;
    }
    requireAuth(request, _response, next);
}
function authenticatedUserId(request) {
    if (!request.auth) {
        throw new ApiError_1.ApiError(401, "UNAUTHORIZED", "A valid authentication token is required.");
    }
    return request.auth.userId;
}
//# sourceMappingURL=auth.middleware.js.map