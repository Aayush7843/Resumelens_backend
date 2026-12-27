"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.verifyOtp = verifyOtp;
exports.resendOtp = resendOtp;
exports.login = login;
exports.logout = logout;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.me = me;
exports.deleteAccount = deleteAccount;
const auth_service_1 = require("../services/auth.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const auth_validator_1 = require("../validators/auth.validator");
const jwt_1 = require("../utils/jwt");
const env_1 = require("../config/env");
const user_controller_1 = require("./user.controller");
async function register(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.registerSchema, request.body);
    const verification = await (0, auth_service_1.registerUser)(input);
    response.status(202).json(verification);
}
async function verifyOtp(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.verifyOtpSchema, request.body);
    const session = await (0, auth_service_1.verifyRegistrationOtp)(input);
    setAuthCookie(response, session.token, true);
    response.status(201).json({ user: session.user, isDemoSession: false });
}
async function resendOtp(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.resendOtpSchema, request.body);
    response.status(200).json(await (0, auth_service_1.resendRegistrationOtp)(input.email));
}
async function login(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.loginSchema, request.body);
    const session = await (0, auth_service_1.loginUser)(input);
    setAuthCookie(response, session.token, input.rememberMe ?? true);
    response.status(200).json({ user: session.user, isDemoSession: false });
}
async function logout(_request, response) {
    response.clearCookie("resumelens_auth", {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === "production",
        sameSite: env_1.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
    });
    response.status(200).json({ ok: true });
}
async function forgotPassword(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.forgotPasswordSchema, request.body);
    response.status(200).json(await (0, auth_service_1.requestPasswordReset)(input.email));
}
async function resetPassword(request, response) {
    const input = (0, auth_validator_1.validateBody)(auth_validator_1.resetPasswordSchema, request.body);
    await (0, auth_service_1.resetUserPassword)(input.token, input.password);
    response.status(200).json({ reset: true });
}
async function me(request, response) {
    response.status(200).json(await (0, user_controller_1.getProfileWithStats)((0, auth_middleware_1.authenticatedUserId)(request)));
}
async function deleteAccount(request, response) {
    const userId = (0, auth_middleware_1.authenticatedUserId)(request);
    await (0, auth_service_1.deleteUserAccount)(userId);
    response.clearCookie("resumelens_auth", {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === "production",
        sameSite: env_1.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
    });
    response.status(200).json({ deleted: true });
}
function setAuthCookie(response, token, rememberMe) {
    response.cookie("resumelens_auth", token, {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === "production",
        sameSite: env_1.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
        maxAge: (0, jwt_1.getTokenLifetimeSeconds)(rememberMe) * 1000,
    });
}
//# sourceMappingURL=auth.controller.js.map