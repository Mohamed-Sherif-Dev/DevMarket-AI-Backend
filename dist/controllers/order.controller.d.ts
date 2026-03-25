import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
export declare function createCheckout(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function stripeWebhook(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function getMyOrders(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getOrder(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getDownloadLink(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getAllOrders(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=order.controller.d.ts.map