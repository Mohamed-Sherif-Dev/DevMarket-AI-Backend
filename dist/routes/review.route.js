"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const review_controller_1 = require("../controllers/review.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.get("/product/:productId", review_controller_1.getProductReviews);
router.post("/product/:productId", auth_middleware_1.protect, review_controller_1.addReview);
router.put("/:id", auth_middleware_1.protect, review_controller_1.updateReview);
router.delete("/:id", auth_middleware_1.protect, review_controller_1.deleteReview);
exports.default = router;
//# sourceMappingURL=review.route.js.map