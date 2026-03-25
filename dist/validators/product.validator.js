"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.querySchema = exports.updateProductSchema = exports.createProductSchema = void 0;
const zod_1 = require("zod");
exports.createProductSchema = zod_1.z.object({
    title: zod_1.z.string().min(3, "Title must be at least 3 characters").max(100),
    description: zod_1.z.string().min(10, "Description must be at least 10 characters"),
    price: zod_1.z.number().min(0, "Price must be positive"),
    category: zod_1.z.string().min(1, "Category is required"),
    tags: zod_1.z.array(zod_1.z.string()).optional().default([]),
    featured: zod_1.z.boolean().optional().default(false),
});
exports.updateProductSchema = exports.createProductSchema.partial();
exports.querySchema = zod_1.z.object({
    page: zod_1.z.string().optional().default("1"),
    limit: zod_1.z.string().optional().default("10"),
    category: zod_1.z.string().optional(),
    search: zod_1.z.string().optional(),
    minPrice: zod_1.z.string().optional(),
    maxPrice: zod_1.z.string().optional(),
    sort: zod_1.z.enum(["newest", "oldest", "price_asc", "price_desc", "popular"]).optional().default("newest"),
    featured: zod_1.z.string().optional(),
});
//# sourceMappingURL=product.validator.js.map