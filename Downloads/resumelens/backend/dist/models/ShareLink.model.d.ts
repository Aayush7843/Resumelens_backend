import { Types } from "mongoose";
import { PublicSharePreview } from "../types/resume.types";
export interface ShareLinkRecord {
    userId?: Types.ObjectId;
    reportId?: Types.ObjectId;
    sourceScanTokenHash?: string;
    tokenHash: string;
    revokeTokenHash: string;
    preview: PublicSharePreview;
    expiresAt: Date;
    createdAt: Date;
}
export declare const ShareLink: import("mongoose").Model<any, {}, {}, {}, any, any, any>;
