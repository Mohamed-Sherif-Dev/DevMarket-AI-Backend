"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProducts = getProducts;
exports.getProduct = getProduct;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
exports.getMyProducts = getMyProducts;
const Product_1 = require("../models/Product");
const Review_1 = require("../models/Review");
const cloudinary_1 = require("../config/cloudinary");
const redis_1 = require("../config/redis");
const response_1 = require("../utils/response");
const CACHE_TTL = 300; // 5 minutes
// ── Get All Products ──────────────────────────────────────
async function getProducts(req, res) {
    try {
        const { page = "1", limit = "10", category, search, minPrice, maxPrice, sort = "newest", featured, } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Cache key
        const cacheKey = `products:${JSON.stringify(req.query)}`;
        const redis = (0, redis_1.getRedis)();
        if (redis) {
            const cached = await redis.get(cacheKey);
            if (cached) {
                return res.json(JSON.parse(cached));
            }
        }
        // Build query
        const query = {};
        if (category)
            query.category = category;
        if (featured === "true")
            query.featured = true;
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice)
                query.price.$gte = parseFloat(minPrice);
            if (maxPrice)
                query.price.$lte = parseFloat(maxPrice);
        }
        if (search) {
            query.$text = { $search: search };
        }
        // Sort
        const sortMap = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            price_asc: { price: 1 },
            price_desc: { price: -1 },
            popular: { downloads: -1 },
        };
        const [products, total] = await Promise.all([
            Product_1.Product.find(query)
                .sort(sortMap[sort])
                .skip(skip)
                .limit(limitNum)
                .populate("seller", "name avatar"),
            Product_1.Product.countDocuments(query),
        ]);
        const response = (0, response_1.successResponse)(res, {
            products,
            pagination: {
                total,
                page: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum,
            },
        });
        // Cache response
        if (redis) {
            await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify({
                success: true,
                message: "Success",
                data: {
                    products,
                    pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum), limit: limitNum },
                },
            }));
        }
        return response;
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get products", 500);
    }
}
// ── Get Single Product ────────────────────────────────────
async function getProduct(req, res) {
    try {
        const { id } = req.params;
        const cacheKey = `product:${id}`;
        const redis = (0, redis_1.getRedis)();
        if (redis) {
            const cached = await redis.get(cacheKey);
            if (cached)
                return res.json(JSON.parse(cached));
        }
        const product = await Product_1.Product.findById(id)
            .populate("seller", "name avatar email");
        if (!product) {
            return (0, response_1.errorResponse)(res, "Product not found", 404);
        }
        // Get reviews
        const reviews = await Review_1.Review.find({ product: id })
            .populate("user", "name avatar")
            .sort({ createdAt: -1 });
        const avgRating = reviews.length > 0
            ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
            : 0;
        const data = { product, reviews, avgRating: parseFloat(avgRating.toFixed(1)) };
        if (redis) {
            await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify({ success: true, message: "Success", data }));
        }
        return (0, response_1.successResponse)(res, data);
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get product", 500);
    }
}
// ── Create Product ────────────────────────────────────────
async function createProduct(req, res) {
    try {
        const productData = {
            ...req.body,
            seller: req.user._id,
        };
        if (req.files) {
            const files = req.files;
            if (files.image?.[0]) {
                productData.image = files.image[0].path;
                productData.imagePublicId = files.image[0].filename;
            }
            if (files.file?.[0]) {
                productData.fileUrl = files.file[0].path;
                productData.filePublicId = files.file[0].filename;
            }
        }
        const product = await Product_1.Product.create(productData);
        // Invalidate cache
        const redis = (0, redis_1.getRedis)();
        if (redis) {
            const keys = await redis.keys("products:*");
            if (keys.length)
                await redis.del(keys);
        }
        return (0, response_1.successResponse)(res, product, "Product created successfully", 201);
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to create product", 500);
    }
}
// ── Update Product ────────────────────────────────────────
async function updateProduct(req, res) {
    try {
        const { id } = req.params;
        const product = await Product_1.Product.findById(id);
        if (!product)
            return (0, response_1.errorResponse)(res, "Product not found", 404);
        if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
            return (0, response_1.errorResponse)(res, "Not authorized", 403);
        }
        const updateData = { ...req.body };
        if (req.files) {
            const files = req.files;
            if (files.image?.[0]) {
                if (product.imagePublicId)
                    await cloudinary_1.cloudinary.uploader.destroy(product.imagePublicId);
                updateData.image = files.image[0].path;
                updateData.imagePublicId = files.image[0].filename;
            }
            if (files.file?.[0]) {
                if (product.filePublicId)
                    await cloudinary_1.cloudinary.uploader.destroy(product.filePublicId, { resource_type: "raw" });
                updateData.fileUrl = files.file[0].path;
                updateData.filePublicId = files.file[0].filename;
            }
        }
        const updated = await Product_1.Product.findByIdAndUpdate(id, updateData, { new: true });
        // Invalidate cache
        const redis = (0, redis_1.getRedis)();
        if (redis) {
            await redis.del(`product:${id}`);
            const keys = await redis.keys("products:*");
            if (keys.length)
                await redis.del(keys);
        }
        return (0, response_1.successResponse)(res, updated, "Product updated");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to update product", 500);
    }
}
// ── Delete Product ────────────────────────────────────────
async function deleteProduct(req, res) {
    try {
        const { id } = req.params;
        const product = await Product_1.Product.findById(id);
        if (!product)
            return (0, response_1.errorResponse)(res, "Product not found", 404);
        if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
            return (0, response_1.errorResponse)(res, "Not authorized", 403);
        }
        // Delete files from Cloudinary
        if (product.imagePublicId) {
            await cloudinary_1.cloudinary.uploader.destroy(product.imagePublicId);
        }
        if (product.filePublicId) {
            await cloudinary_1.cloudinary.uploader.destroy(product.filePublicId, { resource_type: "raw" });
        }
        await product.deleteOne();
        // Invalidate cache
        const redis = (0, redis_1.getRedis)();
        if (redis) {
            await redis.del(`product:${id}`);
            const keys = await redis.keys("products:*");
            if (keys.length)
                await redis.del(keys);
        }
        return (0, response_1.successResponse)(res, null, "Product deleted");
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to delete product", 500);
    }
}
// ── Get My Products ───────────────────────────────────────
async function getMyProducts(req, res) {
    try {
        const products = await Product_1.Product.find({ seller: req.user._id })
            .sort({ createdAt: -1 });
        return (0, response_1.successResponse)(res, products);
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get products", 500);
    }
}
//# sourceMappingURL=product.controller.js.map