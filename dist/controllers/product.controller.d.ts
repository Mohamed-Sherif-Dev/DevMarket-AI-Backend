import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
export declare function getProducts(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getProduct(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function createProduct(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function updateProduct(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function deleteProduct(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getMyProducts(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=product.controller.d.ts.map