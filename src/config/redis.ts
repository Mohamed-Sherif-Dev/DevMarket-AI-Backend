import { createClient } from "redis"

let redisClient: ReturnType<typeof createClient>

export async function connectRedis() {
  try {
    redisClient = createClient({ url: process.env.REDIS_URL })
    redisClient.on("error", (err) => console.error("Redis error:", err))
    await redisClient.connect()
    console.log("✅ Redis Connected")
  } catch (error) {
    console.error("❌ Redis connection error:", error)
  }
}

export function getRedis() {
  return redisClient
}