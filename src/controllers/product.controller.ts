import { Request, Response } from "express"
import { Product } from "../models/Product"
import { Review } from "../models/Review"
import { cloudinary } from "../config/cloudinary"
import { getRedis } from "../config/redis"
import { successResponse, errorResponse } from "../utils/response"
import { AuthRequest } from "../middlewares/auth.middleware"

const CACHE_TTL = 300 // 5 minutes

// ── Get All Products ──────────────────────────────────────
export async function getProducts(req: Request, res: Response) {
  try {
    const {
      page = "1",
      limit = "10",
      category,
      search,
      minPrice,
      maxPrice,
      sort = "newest",
      featured,
    } = req.query

    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)
    const skip = (pageNum - 1) * limitNum

    // Cache key
    const cacheKey = `products:${JSON.stringify(req.query)}`
    const redis = getRedis()

    if (redis) {
      const cached = await redis.get(cacheKey)
      if (cached) {
        return res.json(JSON.parse(cached))
      }
    }

    // Build query
    const query: any = {}

    if (category) query.category = category
    if (featured === "true") query.featured = true
    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = parseFloat(minPrice as string)
      if (maxPrice) query.price.$lte = parseFloat(maxPrice as string)
    }
    if (search) {
      query.$text = { $search: search as string }
    }

    // Sort
    const sortMap: Record<string, any> = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popular: { downloads: -1 },
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sortMap[sort as string])
        .skip(skip)
        .limit(limitNum)
        .populate("seller", "name avatar"),
      Product.countDocuments(query),
    ])

    const response = successResponse(res, {
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    })

    // Cache response
    if (redis) {
      await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify({
        success: true,
        message: "Success",
        data: {
          products,
          pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum), limit: limitNum },
        },
      }))
    }

    return response
  } catch {
    return errorResponse(res, "Failed to get products", 500)
  }
}

// ── Get Single Product ────────────────────────────────────
export async function getProduct(req: Request, res: Response) {
  try {
    const { id } = req.params

    const cacheKey = `product:${id}`
    const redis = getRedis()

    if (redis) {
      const cached = await redis.get(cacheKey)
      if (cached) return res.json(JSON.parse(cached))
    }

    const product = await Product.findById(id)
      .populate("seller", "name avatar email")

    if (!product) {
      return errorResponse(res, "Product not found", 404)
    }

    // Get reviews
    const reviews = await Review.find({ product: id })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 })

    const avgRating = reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0

    const data = { product, reviews, avgRating: parseFloat(avgRating.toFixed(1)) }

    if (redis) {
      await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify({ success: true, message: "Success", data }))
    }

    return successResponse(res, data)
  } catch {
    return errorResponse(res, "Failed to get product", 500)
  }
}

// ── Create Product ────────────────────────────────────────
export async function createProduct(req: AuthRequest, res: Response) {
  try {
    const productData = {
      ...req.body,
      seller: req.user._id,
    }

    if (req.files) {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] }
      if (files.image?.[0]) {
        productData.image = (files.image[0] as any).path
        productData.imagePublicId = (files.image[0] as any).filename
      }
      if (files.file?.[0]) {
        productData.fileUrl = (files.file[0] as any).path
        productData.filePublicId = (files.file[0] as any).filename
      }
    }

    const product = await Product.create(productData)

    // Invalidate cache
    const redis = getRedis()
    if (redis) {
      const keys = await redis.keys("products:*")
      if (keys.length) await redis.del(keys)
    }

    return successResponse(res, product, "Product created successfully", 201)
  } catch {
    return errorResponse(res, "Failed to create product", 500)
  }
}

// ── Update Product ────────────────────────────────────────
export async function updateProduct(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params

    const product = await Product.findById(id)
    if (!product) return errorResponse(res, "Product not found", 404)

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return errorResponse(res, "Not authorized", 403)
    }

    const updateData = { ...req.body }

    if (req.files) {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] }
      if (files.image?.[0]) {
        if (product.imagePublicId) await cloudinary.uploader.destroy(product.imagePublicId)
        updateData.image = (files.image[0] as any).path
        updateData.imagePublicId = (files.image[0] as any).filename
      }
      if (files.file?.[0]) {
        if (product.filePublicId) await cloudinary.uploader.destroy(product.filePublicId, { resource_type: "raw" })
        updateData.fileUrl = (files.file[0] as any).path
        updateData.filePublicId = (files.file[0] as any).filename
      }
    }

    const updated = await Product.findByIdAndUpdate(id, updateData, { new: true })

    // Invalidate cache
    const redis = getRedis()
    if (redis) {
      await redis.del(`product:${id}`)
      const keys = await redis.keys("products:*")
      if (keys.length) await redis.del(keys)
    }

    return successResponse(res, updated, "Product updated")
  } catch {
    return errorResponse(res, "Failed to update product", 500)
  }
}

// ── Delete Product ────────────────────────────────────────
export async function deleteProduct(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params

    const product = await Product.findById(id)
    if (!product) return errorResponse(res, "Product not found", 404)

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return errorResponse(res, "Not authorized", 403)
    }

    // Delete files from Cloudinary
    if (product.imagePublicId) {
      await cloudinary.uploader.destroy(product.imagePublicId)
    }
    if (product.filePublicId) {
      await cloudinary.uploader.destroy(product.filePublicId, { resource_type: "raw" })
    }

    await product.deleteOne()

    // Invalidate cache
    const redis = getRedis()
    if (redis) {
      await redis.del(`product:${id}`)
      const keys = await redis.keys("products:*")
      if (keys.length) await redis.del(keys)
    }

    return successResponse(res, null, "Product deleted")
  } catch {
    return errorResponse(res, "Failed to delete product", 500)
  }
}

// ── Get My Products ───────────────────────────────────────
export async function getMyProducts(req: AuthRequest, res: Response) {
  try {
    const products = await Product.find({ seller: req.user._id })
      .sort({ createdAt: -1 })

    return successResponse(res, products)
  } catch {
    return errorResponse(res, "Failed to get products", 500)
  }
}