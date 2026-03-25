"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.verifyEmail = verifyEmail;
exports.login = login;
exports.refreshToken = refreshToken;
exports.logout = logout;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.getMe = getMe;
exports.changePassword = changePassword;
const crypto_1 = __importDefault(require("crypto"));
const User_1 = require("../models/User");
const jwt_1 = require("../utils/jwt");
const email_1 = require("../utils/email");
const response_1 = require("../utils/response");
// ── Register ──────────────────────────────────────────────
async function register(req, res) {
    try {
        const { name, email, password } = req.body;
        const exists = await User_1.User.findOne({ email });
        if (exists) {
            return (0, response_1.errorResponse)(res, "Email already registered", 400);
        }
        const emailVerifyToken = crypto_1.default.randomBytes(32).toString("hex");
        const user = await User_1.User.create({
            name,
            email,
            password,
            emailVerifyToken,
        });
        await (0, email_1.sendVerificationEmail)(email, emailVerifyToken);
        return (0, response_1.successResponse)(res, { id: user._id, name: user.name, email: user.email }, "Registration successful! Please verify your email.", 201);
    }
    catch (error) {
        console.error("❌ Registration error:", error);
        return (0, response_1.errorResponse)(res, error.message || "Registration failed", 500);
    }
}
// ── Verify Email ──────────────────────────────────────────
async function verifyEmail(req, res) {
    try {
        const { token } = req.params;
        const user = await User_1.User.findOne({ emailVerifyToken: token }).select("+emailVerifyToken");
        if (!user) {
            return (0, response_1.errorResponse)(res, "Invalid or expired verification token", 400);
        }
        user.isEmailVerified = true;
        user.emailVerifyToken = undefined;
        await user.save();
        return (0, response_1.successResponse)(res, null, "Email verified successfully!");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Email verification failed", 500);
    }
}
// ── Login ─────────────────────────────────────────────────
async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await User_1.User.findOne({ email }).select("+password +refreshToken");
        if (!user || !user.password) {
            return (0, response_1.errorResponse)(res, "Invalid email or password", 401);
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return (0, response_1.errorResponse)(res, "Invalid email or password", 401);
        }
        if (!user.isEmailVerified) {
            return (0, response_1.errorResponse)(res, "Please verify your email first", 403);
        }
        const accessToken = (0, jwt_1.generateAccessToken)(user._id.toString(), user.role);
        const refreshToken = (0, jwt_1.generateRefreshToken)(user._id.toString());
        user.refreshToken = refreshToken;
        await user.save();
        return (0, response_1.successResponse)(res, {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            },
            accessToken,
            refreshToken,
        }, "Login successful");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Login failed", 500);
    }
}
// ── Refresh Token ─────────────────────────────────────────
async function refreshToken(req, res) {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return (0, response_1.errorResponse)(res, "Refresh token required", 400);
        }
        const decoded = (0, jwt_1.verifyRefreshToken)(refreshToken);
        const user = await User_1.User.findById(decoded.userId).select("+refreshToken");
        if (!user || user.refreshToken !== refreshToken) {
            return (0, response_1.errorResponse)(res, "Invalid refresh token", 401);
        }
        const newAccessToken = (0, jwt_1.generateAccessToken)(user._id.toString(), user.role);
        const newRefreshToken = (0, jwt_1.generateRefreshToken)(user._id.toString());
        user.refreshToken = newRefreshToken;
        await user.save();
        return (0, response_1.successResponse)(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, "Token refreshed");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Invalid refresh token", 401);
    }
}
// ── Logout ────────────────────────────────────────────────
async function logout(req, res) {
    try {
        await User_1.User.findByIdAndUpdate(req.user._id, { refreshToken: null });
        return (0, response_1.successResponse)(res, null, "Logged out successfully");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Logout failed", 500);
    }
}
// ── Forgot Password ───────────────────────────────────────
async function forgotPassword(req, res) {
    try {
        const { email } = req.body;
        const user = await User_1.User.findOne({ email });
        if (!user) {
            // Don't reveal if email exists
            return (0, response_1.successResponse)(res, null, "If this email exists, a reset link has been sent");
        }
        const resetToken = crypto_1.default.randomBytes(32).toString("hex");
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await user.save();
        await (0, email_1.sendPasswordResetEmail)(email, resetToken);
        return (0, response_1.successResponse)(res, null, "Password reset email sent");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to send reset email", 500);
    }
}
// ── Reset Password ────────────────────────────────────────
async function resetPassword(req, res) {
    try {
        const { token, password } = req.body;
        const user = await User_1.User.findOne({
            resetPasswordToken: token,
            resetPasswordExpiry: { $gt: new Date() },
        }).select("+resetPasswordToken +resetPasswordExpiry");
        if (!user) {
            return (0, response_1.errorResponse)(res, "Invalid or expired reset token", 400);
        }
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpiry = undefined;
        user.refreshToken = undefined;
        await user.save();
        return (0, response_1.successResponse)(res, null, "Password reset successful");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Password reset failed", 500);
    }
}
// ── Get Me ────────────────────────────────────────────────
async function getMe(req, res) {
    return (0, response_1.successResponse)(res, req.user, "User profile");
}
// ── Change Password ───────────────────────────────────────
async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User_1.User.findById(req.user._id).select("+password");
        if (!user || !user.password) {
            return (0, response_1.errorResponse)(res, "User not found", 404);
        }
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return (0, response_1.errorResponse)(res, "Current password is incorrect", 400);
        }
        user.password = newPassword;
        user.refreshToken = undefined;
        await user.save();
        return (0, response_1.successResponse)(res, null, "Password changed successfully");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to change password", 500);
    }
}
//# sourceMappingURL=auth.controller.js.map