"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const rateLimit_middleware_1 = require("../middlewares/rateLimit.middleware");
const auth_validator_1 = require("../validators/auth.validator");
const router = (0, express_1.Router)();
// Public
router.post("/register", rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.registerSchema), auth_controller_1.register);
router.get("/verify-email/:token", auth_controller_1.verifyEmail);
router.post("/login", rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.loginSchema), auth_controller_1.login);
router.post("/refresh-token", auth_controller_1.refreshToken);
router.post("/forgot-password", rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.forgotPasswordSchema), auth_controller_1.forgotPassword);
router.post("/reset-password", (0, validate_middleware_1.validate)(auth_validator_1.resetPasswordSchema), auth_controller_1.resetPassword);
// Protected
router.get("/me", auth_middleware_1.protect, auth_controller_1.getMe);
router.post("/logout", auth_middleware_1.protect, auth_controller_1.logout);
router.put("/change-password", auth_middleware_1.protect, (0, validate_middleware_1.validate)(auth_validator_1.changePasswordSchema), auth_controller_1.changePassword);
exports.default = router;
//# sourceMappingURL=auth.route.js.map