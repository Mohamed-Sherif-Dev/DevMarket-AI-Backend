"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAccessToken = generateAccessToken;
exports.generateRefreshToken = generateRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
function generateAccessToken(userId, role) {
    const options = {
        expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
    };
    return jsonwebtoken_1.default.sign({ userId, role }, JWT_ACCESS_SECRET, options);
}
function generateRefreshToken(userId) {
    const options = {
        expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
    };
    return jsonwebtoken_1.default.sign({ userId }, JWT_REFRESH_SECRET, options);
}
function verifyAccessToken(token) {
    return jsonwebtoken_1.default.verify(token, JWT_ACCESS_SECRET);
}
function verifyRefreshToken(token) {
    return jsonwebtoken_1.default.verify(token, JWT_REFRESH_SECRET);
}
//# sourceMappingURL=jwt.js.map