"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_2 = __importDefault(require("express"));
const order_controller_1 = require("../controllers/order.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Webhook — raw body needed
router.post("/webhook", express_2.default.raw({ type: "application/json" }), order_controller_1.stripeWebhook);
// Protected
router.post("/checkout", auth_middleware_1.protect, order_controller_1.createCheckout);
router.get("/my-orders", auth_middleware_1.protect, order_controller_1.getMyOrders);
router.get("/admin/all", auth_middleware_1.protect, (0, auth_middleware_1.authorize)("ADMIN"), order_controller_1.getAllOrders);
router.get("/:id", auth_middleware_1.protect, order_controller_1.getOrder);
router.get("/:orderId/download/:productId", auth_middleware_1.protect, order_controller_1.getDownloadLink);
exports.default = router;
//# sourceMappingURL=order.routes.js.map