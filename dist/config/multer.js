"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFile = exports.uploadImage = void 0;
const multer_1 = __importDefault(require("multer"));
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const cloudinary_1 = require("./cloudinary");
const imageStorage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary_1.cloudinary,
    params: {
        folder: "devmarket/products",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 800, height: 600, crop: "fill" }],
    },
});
const fileStorage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary_1.cloudinary,
    params: {
        folder: "devmarket/files",
        resource_type: "raw",
        allowed_formats: ["zip", "pdf", "mp4", "mp3", "json", "csv"],
    },
});
exports.uploadImage = (0, multer_1.default)({
    storage: imageStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});
exports.uploadFile = (0, multer_1.default)({
    storage: fileStorage,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
});
//# sourceMappingURL=multer.js.map