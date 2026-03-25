"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.successResponse = successResponse;
exports.errorResponse = errorResponse;
function successResponse(res, data, message = "Success", statusCode = 200) {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
}
function errorResponse(res, message = "Something went wrong", statusCode = 500, errors) {
    return res.status(statusCode).json({
        success: false,
        message,
        ...(errors && { errors }),
    });
}
//# sourceMappingURL=response.js.map