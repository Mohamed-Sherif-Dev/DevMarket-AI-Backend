import { Request, Response, NextFunction } from "express"
import { ZodSchema, ZodIssue } from "zod"
import { errorResponse } from "../utils/response"

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      const errors = result.error.issues.map((e: ZodIssue) => ({
        field: e.path.join("."),
        message: e.message,
      }))

      return errorResponse(res, "Validation error", 400, errors)
    }

    req.body = result.data
    next()
  }
}