"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const response_1 = require("../utils/response");
function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error.issues.map((e) => ({
                field: e.path.join("."),
                message: e.message,
            }));
            return (0, response_1.errorResponse)(res, "Validation error", 400, errors);
        }
        req.body = result.data;
        next();
    };
}
//# sourceMappingURL=validate.middleware.js.map