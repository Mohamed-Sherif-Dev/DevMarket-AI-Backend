import { Request, Response, NextFunction } from "express"
import { verifyAccessToken } from "../utils/jwt"
import { User } from "../models/User"
import { errorResponse } from "../utils/response"

export interface AuthRequest extends Request {
  user?: any
}

export async function protect(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.headers.authorization?.split(" ")[1]
    if (!token) {
      return errorResponse(res, "Not authorized", 401)
    }

    const decoded = verifyAccessToken(token) as { userId: string; role: string }
    const user = await User.findById(decoded.userId).select("-password")

    if (!user) {
      return errorResponse(res, "User not found", 401)
    }

    req.user = user
    next()
  } catch {
    return errorResponse(res, "Invalid token", 401)
  }
}

export function authorize(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user?.role)) {
      return errorResponse(res, "Not authorized for this action", 403)
    }
    next()
  }
}