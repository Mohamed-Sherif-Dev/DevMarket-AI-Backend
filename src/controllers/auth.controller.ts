import { Request, Response } from "express"
import crypto from "crypto"
import { User } from "../models/User"
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt"
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../utils/email"
import { successResponse, errorResponse } from "../utils/response"
import { AuthRequest } from "../middlewares/auth.middleware"

// ── Register ──────────────────────────────────────────────
export async function register(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body

    const exists = await User.findOne({ email })
    if (exists) {
      return errorResponse(res, "Email already registered", 400)
    }

    const emailVerifyToken = crypto.randomBytes(32).toString("hex")

    const user = await User.create({
      name,
      email,
      password,
      emailVerifyToken,
    })

    await sendVerificationEmail(email, emailVerifyToken)

    return successResponse(
      res,
      { id: user._id, name: user.name, email: user.email },
      "Registration successful! Please verify your email.",
      201
    )
  } catch (error : any) {
    console.error("❌ Registration error:", error)
    return errorResponse(res, error.message || "Registration failed", 500)
  }
}

// ── Verify Email ──────────────────────────────────────────
export async function verifyEmail(req: Request, res: Response) {
  try {
    const { token } = req.params

    const user = await User.findOne({ emailVerifyToken: token }).select(
      "+emailVerifyToken"
    )

    if (!user) {
      return errorResponse(res, "Invalid or expired verification token", 400)
    }

    user.isEmailVerified = true
    user.emailVerifyToken = undefined
    await user.save()

    return successResponse(res, null, "Email verified successfully!")
  } catch {
    return errorResponse(res, "Email verification failed", 500)
  }
}

// ── Login ─────────────────────────────────────────────────
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email }).select("+password +refreshToken")
    if (!user || !user.password) {
      return errorResponse(res, "Invalid email or password", 401)
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return errorResponse(res, "Invalid email or password", 401)
    }

    if (!user.isEmailVerified) {
      return errorResponse(res, "Please verify your email first", 403)
    }

    const accessToken = generateAccessToken(user._id.toString(), user.role)
    const refreshToken = generateRefreshToken(user._id.toString())

    user.refreshToken = refreshToken
    await user.save()

    return successResponse(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        },
        accessToken,
        refreshToken,
      },
      "Login successful"
    )
  } catch {
    return errorResponse(res, "Login failed", 500)
  }
}

// ── Refresh Token ─────────────────────────────────────────
export async function refreshToken(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) {
      return errorResponse(res, "Refresh token required", 400)
    }

    const decoded = verifyRefreshToken(refreshToken) as { userId: string }
    const user = await User.findById(decoded.userId).select("+refreshToken")

    if (!user || user.refreshToken !== refreshToken) {
      return errorResponse(res, "Invalid refresh token", 401)
    }

    const newAccessToken = generateAccessToken(user._id.toString(), user.role)
    const newRefreshToken = generateRefreshToken(user._id.toString())

    user.refreshToken = newRefreshToken
    await user.save()

    return successResponse(
      res,
      { accessToken: newAccessToken, refreshToken: newRefreshToken },
      "Token refreshed"
    )
  } catch {
    return errorResponse(res, "Invalid refresh token", 401)
  }
}

// ── Logout ────────────────────────────────────────────────
export async function logout(req: AuthRequest, res: Response) {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null })
    return successResponse(res, null, "Logged out successfully")
  } catch {
    return errorResponse(res, "Logout failed", 500)
  }
}

// ── Forgot Password ───────────────────────────────────────
export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      // Don't reveal if email exists
      return successResponse(res, null, "If this email exists, a reset link has been sent")
    }

    const resetToken = crypto.randomBytes(32).toString("hex")
    user.resetPasswordToken = resetToken
    user.resetPasswordExpiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    await user.save()

    await sendPasswordResetEmail(email, resetToken)

    return successResponse(res, null, "Password reset email sent")
  } catch {
    return errorResponse(res, "Failed to send reset email", 500)
  }
}

// ── Reset Password ────────────────────────────────────────
export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, password } = req.body

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpiry")

    if (!user) {
      return errorResponse(res, "Invalid or expired reset token", 400)
    }

    user.password = password
    user.resetPasswordToken = undefined
    user.resetPasswordExpiry = undefined
    user.refreshToken = undefined
    await user.save()

    return successResponse(res, null, "Password reset successful")
  } catch {
    return errorResponse(res, "Password reset failed", 500)
  }
}

// ── Get Me ────────────────────────────────────────────────
export async function getMe(req: AuthRequest, res: Response) {
  return successResponse(res, req.user, "User profile")
}

// ── Change Password ───────────────────────────────────────
export async function changePassword(req: AuthRequest, res: Response) {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await User.findById(req.user._id).select("+password")
    if (!user || !user.password) {
      return errorResponse(res, "User not found", 404)
    }

    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      return errorResponse(res, "Current password is incorrect", 400)
    }

    user.password = newPassword
    user.refreshToken = undefined
    await user.save()

    return successResponse(res, null, "Password changed successfully")
  } catch {
    return errorResponse(res, "Failed to change password", 500)
  }
}