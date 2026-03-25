"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const db_1 = require("./config/db");
const redis_1 = require("./config/redis");
const rateLimit_middleware_1 = require("./middlewares/rateLimit.middleware");
const swagger_1 = require("./config/swagger");
// Routes
const auth_route_1 = __importDefault(require("./routes/auth.route"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const product_routes_1 = __importDefault(require("./routes/product.routes"));
const order_routes_1 = __importDefault(require("./routes/order.routes"));
const review_route_1 = __importDefault(require("./routes/review.route"));
const app = (0, express_1.default)();
// Security
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
}));
// Rate Limiting
app.use(rateLimit_middleware_1.globalLimiter);
// Body Parser
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Logger
if (process.env.NODE_ENV === "development") {
    app.use((0, morgan_1.default)("dev"));
}
// Health Check
app.get("/health", (_, res) => {
    res.json({ success: true, message: "DevMarket API is running 🚀", timestamp: new Date() });
});
// Routes
app.use("/api/v1/auth", auth_route_1.default);
app.use("/api/v1/users", user_routes_1.default);
app.use("/api/v1/products", product_routes_1.default);
app.use("/api/v1/orders", order_routes_1.default);
app.use("/api/v1/reviews", review_route_1.default);
(0, swagger_1.setupSwagger)(app);
// 404
app.use((_, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});
// Start
const PORT = process.env.PORT || 5000;
async function start() {
    await (0, db_1.connectDB)();
    await (0, redis_1.connectRedis)();
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📚 Health: http://localhost:${PORT}/health`);
    });
}
start();
exports.default = app;
//# sourceMappingURL=index.js.map