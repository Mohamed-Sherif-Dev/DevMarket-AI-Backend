import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
export declare function addReview(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function updateReview(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function deleteReview(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getProductReviews(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=review.controller.d.ts.map