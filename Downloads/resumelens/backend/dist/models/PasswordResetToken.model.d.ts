import { Types } from "mongoose";
export interface PasswordResetTokenRecord {
    userId: Types.ObjectId;
    tokenHash: string;
    expiresAt: Date;
    createdAt: Date;
}
export declare const PasswordResetToken: import("mongoose").Model<any, {}, {}, {}, any, any, any>;
