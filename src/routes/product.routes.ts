import { Router } from "express"
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} from "../controllers/product.controller"
import { protect, authorize } from "../middlewares/auth.middleware"
import { validate } from "../middlewares/validate.middleware"
import { uploadLimiter } from "../middlewares/rateLimit.middleware"
import { uploadImage, uploadFile } from "../config/multer"
import { createProductSchema, updateProductSchema } from "../validators/product.validator"

const router = Router()

const uploadFields = uploadImage.fields([
  { name: "image", maxCount: 1 },
  { name: "file", maxCount: 1 },
])

// Public
router.get("/", getProducts)
router.get("/:id", getProduct)

// Protected
router.get("/seller/my-products", protect, getMyProducts)

router.post(
  "/",
  protect,
  authorize("SELLER", "ADMIN"),
  uploadLimiter,
  uploadFields,
  (req, _, next) => { req.body.price = parseFloat(req.body.price); next() },
  validate(createProductSchema),
  createProduct
)

router.put(
  "/:id",
  protect,
  uploadLimiter,
  uploadFields,
  validate(updateProductSchema),
  updateProduct
)

router.delete("/:id", protect, deleteProduct)

export default router