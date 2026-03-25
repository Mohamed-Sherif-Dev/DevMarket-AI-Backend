

import "dotenv/config"
import express from "express"
import helmet from "helmet"
import cors from "cors"
import morgan from "morgan"
import { connectDB } from "./config/db"
import { connectRedis } from "./config/redis"
import { globalLimiter } from "./middlewares/rateLimit.middleware"
import {setupSwagger} from "./config/swagger"

// Routes
import authRoutes from "./routes/auth.route"
import userRoutes from "./routes/user.routes"
import productRoutes from "./routes/product.routes"
import orderRoutes from "./routes/order.routes"
import reviewRoutes from "./routes/review.route"

const app = express()

// Security
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  credentials: true,
}))

// Rate Limiting
app.use(globalLimiter)

// Body Parser
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Logger
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"))
}

// Health Check
app.get("/health", (_, res) => {
  res.json({ success: true, message: "DevMarket API is running 🚀", timestamp: new Date() })
})

// Routes
app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/users", userRoutes)
app.use("/api/v1/products", productRoutes)
app.use("/api/v1/orders", orderRoutes)
app.use("/api/v1/reviews", reviewRoutes)

setupSwagger(app)
// 404
app.use((_, res) => {
  res.status(404).json({ success: false, message: "Route not found" })
})

// Start
const PORT = process.env.PORT || 5000

async function start() {
  await connectDB()
  await connectRedis()
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📚 Health: http://localhost:${PORT}/health`)
  })
}

start()

export default app