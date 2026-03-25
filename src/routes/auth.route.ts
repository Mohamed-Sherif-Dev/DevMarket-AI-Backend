import { Router } from "express"
import {
  register,
  verifyEmail,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
  changePassword,
} from "../controllers/auth.controller"
import { protect } from "../middlewares/auth.middleware"
import { validate } from "../middlewares/validate.middleware"
import { authLimiter } from "../middlewares/rateLimit.middleware"
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "../validators/auth.validator"

const router = Router()

// Public
router.post("/register", authLimiter, validate(registerSchema), register)
router.get("/verify-email/:token", verifyEmail)
router.post("/login", authLimiter, validate(loginSchema), login)
router.post("/refresh-token", refreshToken)
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPassword)
router.post("/reset-password", validate(resetPasswordSchema), resetPassword)

// Protected
router.get("/me", protect, getMe)
router.post("/logout", protect, logout)
router.put("/change-password", protect, validate(changePasswordSchema), changePassword)

export default router