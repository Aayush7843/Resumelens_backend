import { NextFunction, Request, RequestHandler, Response } from "express";
type AsyncController = (request: Request, response: Response, next: NextFunction) => Promise<unknown>;
export declare function asyncHandler(controller: AsyncController): RequestHandler;
export {};
