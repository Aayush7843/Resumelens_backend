import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
export declare function requireAuth(request: Request, _response: Response, next: NextFunction): void;
export declare function optionalAuth(request: Request, _response: Response, next: NextFunction): void;
export declare function authenticatedUserId(request: Request): mongoose.Types.ObjectId;
