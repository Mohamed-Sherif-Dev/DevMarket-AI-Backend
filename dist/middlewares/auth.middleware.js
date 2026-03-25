"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.protect = protect;
exports.authorize = authorize;
const jwt_1 = require("../utils/jwt");
const User_1 = require("../models/User");
const response_1 = require("../utils/response");
async function protect(req, res, next) {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return (0, response_1.errorResponse)(res, "Not authorized", 401);
        }
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        const user = await User_1.User.findById(decoded.userId).select("-password");
        if (!user) {
            return (0, response_1.errorResponse)(res, "User not found", 401);
        }
        req.user = user;
        next();
    }
    catch {
        return (0, response_1.errorResponse)(res, "Invalid token", 401);
    }
}
function authorize(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user?.role)) {
            return (0, response_1.errorResponse)(res, "Not authorized for this action", 403);
        }
        next();
    };
}
//# sourceMappingURL=auth.middleware.js.map