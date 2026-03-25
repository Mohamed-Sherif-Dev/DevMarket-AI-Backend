import { Router } from "express"
import express from "express"
import {
  createCheckout,
  stripeWebhook,
  getMyOrders,
  getOrder,
  getDownloadLink,
  getAllOrders,
} from "../controllers/order.controller"
import { protect, authorize } from "../middlewares/auth.middleware"

const router = Router()

// Webhook — raw body needed
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
)

// Protected
router.post("/checkout", protect, createCheckout)
router.get("/my-orders", protect, getMyOrders)
router.get("/admin/all", protect, authorize("ADMIN"), getAllOrders)
router.get("/:id", protect, getOrder)
router.get("/:orderId/download/:productId", protect, getDownloadLink)

export default router