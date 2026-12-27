import { Types } from "mongoose";
import { ResumeFileFormat } from "../types/resume.types";
export interface ResumeUploadRecord {
    userId: Types.ObjectId;
    fileName: string;
    fileType: ResumeFileFormat;
    fileSizeBytes: number;
    fileData: Buffer;
    expiresAt: Date;
    createdAt: Date;
}
export declare const ResumeUpload: import("mongoose").Model<any, {}, {}, {}, any, any, any>;
