"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = asyncHandler;
function asyncHandler(controller) {
    return (request, response, next) => {
        void Promise.resolve(controller(request, response, next)).catch(next);
    };
}
//# sourceMappingURL=asyncHandler.js.map