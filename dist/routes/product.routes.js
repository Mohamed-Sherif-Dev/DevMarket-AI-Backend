"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const product_controller_1 = require("../controllers/product.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const rateLimit_middleware_1 = require("../middlewares/rateLimit.middleware");
const multer_1 = require("../config/multer");
const product_validator_1 = require("../validators/product.validator");
const router = (0, express_1.Router)();
const uploadFields = multer_1.uploadImage.fields([
    { name: "image", maxCount: 1 },
    { name: "file", maxCount: 1 },
]);
// Public
router.get("/", product_controller_1.getProducts);
router.get("/:id", product_controller_1.getProduct);
// Protected
router.get("/seller/my-products", auth_middleware_1.protect, product_controller_1.getMyProducts);
router.post("/", auth_middleware_1.protect, (0, auth_middleware_1.authorize)("SELLER", "ADMIN"), rateLimit_middleware_1.uploadLimiter, uploadFields, (req, _, next) => { req.body.price = parseFloat(req.body.price); next(); }, (0, validate_middleware_1.validate)(product_validator_1.createProductSchema), product_controller_1.createProduct);
router.put("/:id", auth_middleware_1.protect, rateLimit_middleware_1.uploadLimiter, uploadFields, (0, validate_middleware_1.validate)(product_validator_1.updateProductSchema), product_controller_1.updateProduct);
router.delete("/:id", auth_middleware_1.protect, product_controller_1.deleteProduct);
exports.default = router;
//# sourceMappingURL=product.routes.js.map