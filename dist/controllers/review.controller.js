"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addReview = addReview;
exports.updateReview = updateReview;
exports.deleteReview = deleteReview;
exports.getProductReviews = getProductReviews;
const Review_1 = require("../models/Review");
const Orders_1 = require("../models/Orders");
const redis_1 = require("../config/redis");
const response_1 = require("../utils/response");
// ── Add Review ────────────────────────────────────────────
const mongoose_1 = __importDefault(require("mongoose"));
async function addReview(req, res) {
    try {
        const { productId } = req.params;
        const { rating, comment } = req.body;
        // ✅ Validate productId
        if (!productId || Array.isArray(productId)) {
            return (0, response_1.errorResponse)(res, "Invalid product ID", 400);
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(productId)) {
            return (0, response_1.errorResponse)(res, "Invalid product ID", 400);
        }
        const productObjectId = new mongoose_1.default.Types.ObjectId(productId);
        // ✅ Check if user bought the product
        const hasPurchased = await Orders_1.Order.findOne({
            user: req.user._id,
            status: "PAID",
            "items.product": productObjectId,
        });
        if (!hasPurchased) {
            return (0, response_1.errorResponse)(res, "You must purchase this product to review it", 403);
        }
        // ✅ Check existing review
        const existing = await Review_1.Review.findOne({
            user: req.user._id,
            product: productObjectId,
        });
        if (existing) {
            return (0, response_1.errorResponse)(res, "You already reviewed this product", 400);
        }
        // ✅ Create review
        const review = await Review_1.Review.create({
            user: req.user._id,
            product: productObjectId,
            rating,
            comment,
        });
        await review.populate("user", "name avatar");
        // ✅ Invalidate cache
        const redis = (0, redis_1.getRedis)();
        if (redis)
            await redis.del(`product:${productId}`);
        return (0, response_1.successResponse)(res, review, "Review added", 201);
    }
    catch (error) {
        return (0, response_1.errorResponse)(res, "Failed to add review", 500);
    }
}
// ── Update Review ─────────────────────────────────────────
async function updateReview(req, res) {
    try {
        const review = await Review_1.Review.findOne({
            _id: req.params.id,
            user: req.user._id,
        });
        if (!review)
            return (0, response_1.errorResponse)(res, "Review not found", 404);
        const { rating, comment } = req.body;
        if (rating)
            review.rating = rating;
        if (comment)
            review.comment = comment;
        await review.save();
        const redis = (0, redis_1.getRedis)();
        if (redis)
            await redis.del(`product:${review.product}`);
        return (0, response_1.successResponse)(res, review, "Review updated");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to update review", 500);
    }
}
// ── Delete Review ─────────────────────────────────────────
async function deleteReview(req, res) {
    try {
        const review = await Review_1.Review.findOne({ _id: req.params.id });
        if (!review)
            return (0, response_1.errorResponse)(res, "Review not found", 404);
        if (review.user.toString() !== req.user._id.toString() &&
            req.user.role !== "ADMIN") {
            return (0, response_1.errorResponse)(res, "Not authorized", 403);
        }
        const productId = review.product;
        await review.deleteOne();
        const redis = (0, redis_1.getRedis)();
        if (redis)
            await redis.del(`product:${productId}`);
        return (0, response_1.successResponse)(res, null, "Review deleted");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to delete review", 500);
    }
}
// ── Get Product Reviews ───────────────────────────────────
async function getProductReviews(req, res) {
    try {
        const reviews = await Review_1.Review.find({ product: req.params.productId })
            .populate("user", "name avatar")
            .sort({ createdAt: -1 });
        const avgRating = reviews.length > 0
            ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
            : 0;
        return (0, response_1.successResponse)(res, {
            reviews,
            avgRating: parseFloat(avgRating.toFixed(1)),
            total: reviews.length,
        });
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get reviews", 500);
    }
}
//# sourceMappingURL=review.controller.js.map