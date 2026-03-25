"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = connectRedis;
exports.getRedis = getRedis;
const redis_1 = require("redis");
let redisClient;
async function connectRedis() {
    try {
        redisClient = (0, redis_1.createClient)({ url: process.env.REDIS_URL });
        redisClient.on("error", (err) => console.error("Redis error:", err));
        await redisClient.connect();
        console.log("✅ Redis Connected");
    }
    catch (error) {
        console.error("❌ Redis connection error:", error);
    }
}
function getRedis() {
    return redisClient;
}
//# sourceMappingURL=redis.js.map