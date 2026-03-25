"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const User_1 = require("../models/User");
const response_1 = require("../utils/response");
const multer_1 = require("../config/multer");
const router = (0, express_1.Router)();
// Update profile
router.put("/profile", auth_middleware_1.protect, multer_1.uploadImage.single("avatar"), async (req, res) => {
    try {
        const updates = {};
        if (req.body.name)
            updates.name = req.body.name;
        if (req.file)
            updates.avatar = req.file.path;
        const user = await User_1.User.findByIdAndUpdate(req.user._id, updates, { new: true });
        return (0, response_1.successResponse)(res, user, "Profile updated");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to update profile", 500);
    }
});
// Become seller
router.post("/become-seller", auth_middleware_1.protect, async (req, res) => {
    try {
        if (req.user.role === "SELLER") {
            return (0, response_1.errorResponse)(res, "Already a seller", 400);
        }
        const user = await User_1.User.findByIdAndUpdate(req.user._id, { role: "SELLER" }, { new: true });
        return (0, response_1.successResponse)(res, user, "You are now a seller!");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed", 500);
    }
});
// Admin — get all users
router.get("/", auth_middleware_1.protect, (0, auth_middleware_1.authorize)("ADMIN"), async (_, res) => {
    try {
        const users = await User_1.User.find().sort({ createdAt: -1 });
        return (0, response_1.successResponse)(res, users);
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed", 500);
    }
});
exports.default = router;
//# sourceMappingURL=user.routes.js.map