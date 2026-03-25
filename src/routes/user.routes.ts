import { Router } from "express"
import { protect, authorize } from "../middlewares/auth.middleware"
import { User } from "../models/User"
import { successResponse, errorResponse } from "../utils/response"
import { uploadImage } from "../config/multer"

const router = Router()

// Update profile
router.put("/profile", protect, uploadImage.single("avatar"), async (req: any, res) => {
  try {
    const updates: any = {}
    if (req.body.name) updates.name = req.body.name
    if (req.file) updates.avatar = (req.file as any).path

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
    return successResponse(res, user, "Profile updated")
  } catch {
    return errorResponse(res, "Failed to update profile", 500)
  }
})

// Become seller
router.post("/become-seller", protect, async (req: any, res) => {
  try {
    if (req.user.role === "SELLER") {
      return errorResponse(res, "Already a seller", 400)
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { role: "SELLER" },
      { new: true }
    )
    return successResponse(res, user, "You are now a seller!")
  } catch {
    return errorResponse(res, "Failed", 500)
  }
})

// Admin — get all users
router.get("/", protect, authorize("ADMIN"), async (_, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 })
    return successResponse(res, users)
  } catch {
    return errorResponse(res, "Failed", 500)
  }
})

export default router