"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSwagger = setupSwagger;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "DevMarket API",
            version: "1.0.0",
            description: "REST API for Digital Products Marketplace",
            contact: {
                name: "Mohammed Sherif",
                url: "https://github.com/Mohamed-Sherif-Dev",
            },
        },
        servers: [
            { url: "http://localhost:5000/api/v1", description: "Development" },
            { url: "https://YOUR-RAILWAY-URL/api/v1", description: "Production" },
        ],
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
            schemas: {
                User: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                        email: { type: "string" },
                        role: { type: "string", enum: ["USER", "SELLER", "ADMIN"] },
                        avatar: { type: "string" },
                        isEmailVerified: { type: "boolean" },
                        createdAt: { type: "string" },
                    },
                },
                Product: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        title: { type: "string" },
                        description: { type: "string" },
                        price: { type: "number" },
                        image: { type: "string" },
                        category: { type: "string" },
                        tags: { type: "array", items: { type: "string" } },
                        downloads: { type: "number" },
                        seller: { $ref: "#/components/schemas/User" },
                        createdAt: { type: "string" },
                    },
                },
                Order: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        total: { type: "number" },
                        status: { type: "string", enum: ["PENDING", "PAID", "FAILED", "REFUNDED"] },
                        items: { type: "array" },
                        createdAt: { type: "string" },
                    },
                },
                Error: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string" },
                    },
                },
                Success: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "object" },
                    },
                },
            },
        },
        tags: [
            { name: "Auth", description: "Authentication endpoints" },
            { name: "Users", description: "User management" },
            { name: "Products", description: "Product CRUD" },
            { name: "Orders", description: "Order & payments" },
            { name: "Reviews", description: "Product reviews" },
        ],
        paths: {
            "/auth/register": {
                post: {
                    tags: ["Auth"],
                    summary: "Register new user",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["name", "email", "password"],
                                    properties: {
                                        name: { type: "string", example: "Mohammed Sherif" },
                                        email: { type: "string", example: "test@test.com" },
                                        password: { type: "string", example: "Test1234" },
                                    },
                                },
                            },
                        },
                    },
                    responses: {
                        201: { description: "Registration successful" },
                        400: { description: "Email already exists" },
                    },
                },
            },
            "/auth/login": {
                post: {
                    tags: ["Auth"],
                    summary: "Login user",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["email", "password"],
                                    properties: {
                                        email: { type: "string", example: "test@test.com" },
                                        password: { type: "string", example: "Test1234" },
                                    },
                                },
                            },
                        },
                    },
                    responses: {
                        200: { description: "Login successful with tokens" },
                        401: { description: "Invalid credentials" },
                    },
                },
            },
            "/auth/me": {
                get: {
                    tags: ["Auth"],
                    summary: "Get current user",
                    security: [{ BearerAuth: [] }],
                    responses: {
                        200: { description: "User profile" },
                        401: { description: "Unauthorized" },
                    },
                },
            },
            "/auth/refresh-token": {
                post: {
                    tags: ["Auth"],
                    summary: "Refresh access token",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        refreshToken: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    responses: { 200: { description: "New tokens" } },
                },
            },
            "/auth/forgot-password": {
                post: {
                    tags: ["Auth"],
                    summary: "Send password reset email",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: { email: { type: "string" } },
                                },
                            },
                        },
                    },
                    responses: { 200: { description: "Reset email sent" } },
                },
            },
            "/products": {
                get: {
                    tags: ["Products"],
                    summary: "Get all products",
                    parameters: [
                        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
                        { name: "limit", in: "query", schema: { type: "integer", default: 10 } },
                        { name: "category", in: "query", schema: { type: "string" } },
                        { name: "search", in: "query", schema: { type: "string" } },
                        { name: "minPrice", in: "query", schema: { type: "number" } },
                        { name: "maxPrice", in: "query", schema: { type: "number" } },
                        { name: "sort", in: "query", schema: { type: "string", enum: ["newest", "oldest", "price_asc", "price_desc", "popular"] } },
                    ],
                    responses: { 200: { description: "Products list with pagination" } },
                },
                post: {
                    tags: ["Products"],
                    summary: "Create product (SELLER only)",
                    security: [{ BearerAuth: [] }],
                    requestBody: {
                        content: {
                            "multipart/form-data": {
                                schema: {
                                    type: "object",
                                    required: ["title", "description", "price", "category"],
                                    properties: {
                                        title: { type: "string" },
                                        description: { type: "string" },
                                        price: { type: "number" },
                                        category: { type: "string" },
                                        tags: { type: "array", items: { type: "string" } },
                                        image: { type: "string", format: "binary" },
                                        file: { type: "string", format: "binary" },
                                    },
                                },
                            },
                        },
                    },
                    responses: {
                        201: { description: "Product created" },
                        403: { description: "Must be SELLER" },
                    },
                },
            },
            "/products/{id}": {
                get: {
                    tags: ["Products"],
                    summary: "Get single product",
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
                    responses: { 200: { description: "Product details with reviews" } },
                },
                put: {
                    tags: ["Products"],
                    summary: "Update product",
                    security: [{ BearerAuth: [] }],
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
                    responses: { 200: { description: "Product updated" } },
                },
                delete: {
                    tags: ["Products"],
                    summary: "Delete product",
                    security: [{ BearerAuth: [] }],
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
                    responses: { 200: { description: "Product deleted" } },
                },
            },
            "/orders/checkout": {
                post: {
                    tags: ["Orders"],
                    summary: "Create Stripe checkout session",
                    security: [{ BearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        productIds: { type: "array", items: { type: "string" } },
                                    },
                                },
                            },
                        },
                    },
                    responses: { 200: { description: "Stripe checkout URL" } },
                },
            },
            "/orders/my-orders": {
                get: {
                    tags: ["Orders"],
                    summary: "Get my orders",
                    security: [{ BearerAuth: [] }],
                    responses: { 200: { description: "Orders list" } },
                },
            },
            "/reviews/product/{productId}": {
                get: {
                    tags: ["Reviews"],
                    summary: "Get product reviews",
                    parameters: [{ name: "productId", in: "path", required: true, schema: { type: "string" } }],
                    responses: { 200: { description: "Reviews list" } },
                },
                post: {
                    tags: ["Reviews"],
                    summary: "Add review (must have purchased)",
                    security: [{ BearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        rating: { type: "integer", minimum: 1, maximum: 5 },
                                        comment: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    responses: { 201: { description: "Review added" } },
                },
            },
        },
    },
    apis: [],
};
const specs = (0, swagger_jsdoc_1.default)(options);
function setupSwagger(app) {
    app.use("/api/docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(specs, {
        customCss: `
        .swagger-ui .topbar { background: #161b22; }
        .swagger-ui .topbar-wrapper .link { display: none; }
      `,
        customSiteTitle: "DevMarket API Docs",
    }));
    console.log(`📚 Swagger Docs: http://localhost:${process.env.PORT || 5000}/api/docs`);
}
//# sourceMappingURL=swagger.js.map