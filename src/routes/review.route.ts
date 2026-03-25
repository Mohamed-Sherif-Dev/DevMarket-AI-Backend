import { Router } from "express"
import {
  addReview,
  updateReview,
  deleteReview,
  getProductReviews,
} from "../controllers/review.controller"
import { protect } from "../middlewares/auth.middleware"

const router = Router()

router.get("/product/:productId", getProductReviews)
router.post("/product/:productId", protect, addReview)
router.put("/:id", protect, updateReview)
router.delete("/:id", protect, deleteReview)

export default router