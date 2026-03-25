import jwt from "jsonwebtoken";
export declare function generateAccessToken(userId: string, role: string): string;
export declare function generateRefreshToken(userId: string): string;
export declare function verifyAccessToken(token: string): string | jwt.JwtPayload;
export declare function verifyRefreshToken(token: string): string | jwt.JwtPayload;
//# sourceMappingURL=jwt.d.ts.map