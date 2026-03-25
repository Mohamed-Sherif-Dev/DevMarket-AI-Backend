import { Request, Response } from "express"
import { Review } from "../models/Review"
import { Order } from "../models/Orders"
import { getRedis } from "../config/redis"
import { successResponse, errorResponse } from "../utils/response"
import { AuthRequest } from "../middlewares/auth.middleware"

// ── Add Review ────────────────────────────────────────────
import mongoose from "mongoose"

export async function addReview(req: AuthRequest, res: Response) {
  try {
    const { productId } = req.params
    const { rating, comment } = req.body

    // ✅ Validate productId
    if (!productId || Array.isArray(productId)) {
      return errorResponse(res, "Invalid product ID", 400)
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return errorResponse(res, "Invalid product ID", 400)
    }

    const productObjectId = new mongoose.Types.ObjectId(productId)

    // ✅ Check if user bought the product
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      status: "PAID",
      "items.product": productObjectId,
    })

    if (!hasPurchased) {
      return errorResponse(res, "You must purchase this product to review it", 403)
    }

    // ✅ Check existing review
    const existing = await Review.findOne({
      user: req.user._id,
      product: productObjectId,
    })

    if (existing) {
      return errorResponse(res, "You already reviewed this product", 400)
    }

    // ✅ Create review
    const review = await Review.create({
      user: req.user._id,
      product: productObjectId,
      rating,
      comment,
    })

    await review.populate("user", "name avatar")

    // ✅ Invalidate cache
    const redis = getRedis()
    if (redis) await redis.del(`product:${productId}`)

    return successResponse(res, review, "Review added", 201)
  } catch (error) {
    return errorResponse(res, "Failed to add review", 500)
  }
}

// ── Update Review ─────────────────────────────────────────
export async function updateReview(req: AuthRequest, res: Response) {
  try {
    const review = await Review.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!review) return errorResponse(res, "Review not found", 404)

    const { rating, comment } = req.body
    if (rating) review.rating = rating
    if (comment) review.comment = comment
    await review.save()

    const redis = getRedis()
    if (redis) await redis.del(`product:${review.product}`)

    return successResponse(res, review, "Review updated")
  } catch {
    return errorResponse(res, "Failed to update review", 500)
  }
}

// ── Delete Review ─────────────────────────────────────────
export async function deleteReview(req: AuthRequest, res: Response) {
  try {
    const review = await Review.findOne({ _id: req.params.id })
    if (!review) return errorResponse(res, "Review not found", 404)

    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "ADMIN"
    ) {
      return errorResponse(res, "Not authorized", 403)
    }

    const productId = review.product
    await review.deleteOne()

    const redis = getRedis()
    if (redis) await redis.del(`product:${productId}`)

    return successResponse(res, null, "Review deleted")
  } catch {
    return errorResponse(res, "Failed to delete review", 500)
  }
}

// ── Get Product Reviews ───────────────────────────────────
export async function getProductReviews(req: Request, res: Response) {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 })

    const avgRating = reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0

    return successResponse(res, {
      reviews,
      avgRating: parseFloat(avgRating.toFixed(1)),
      total: reviews.length,
    })
  } catch {
    return errorResponse(res, "Failed to get reviews", 500)
  }
}