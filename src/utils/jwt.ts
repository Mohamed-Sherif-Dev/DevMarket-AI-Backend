import jwt, { SignOptions } from "jsonwebtoken"

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET as string
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET as string

export function generateAccessToken(userId: string, role: string) {
  const options: SignOptions = {
    expiresIn: process.env.JWT_ACCESS_EXPIRES as SignOptions["expiresIn"] || "15m",
  }

  return jwt.sign(
    { userId, role },
    JWT_ACCESS_SECRET,
    options
  )
}

export function generateRefreshToken(userId: string) {
  const options: SignOptions = {
    expiresIn: process.env.JWT_REFRESH_EXPIRES as SignOptions["expiresIn"] || "7d",
  }

  return jwt.sign(
    { userId },
    JWT_REFRESH_SECRET,
    options
  )
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, JWT_ACCESS_SECRET)
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, JWT_REFRESH_SECRET)
}