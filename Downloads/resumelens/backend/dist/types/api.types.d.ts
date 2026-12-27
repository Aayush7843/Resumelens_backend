import { Request } from "express";
import { Types } from "mongoose";
import { JwtUserPayload } from "./user.types";
export interface AuthenticatedRequest extends Request {
    auth: JwtUserPayload & {
        userId: Types.ObjectId;
    };
}
export interface ApiErrorBody {
    status: number;
    code: string;
    message: string;
    details?: Record<string, string[]>;
}
