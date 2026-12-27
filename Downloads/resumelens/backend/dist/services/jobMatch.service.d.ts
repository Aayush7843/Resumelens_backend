import { Types } from "mongoose";
import { JobMatchResult } from "../types/resume.types";
export declare function createJobMatch(userId: Types.ObjectId, resumeId: string, jobTitle: string, jobDescription: string): Promise<JobMatchResult>;
export declare function getJobMatch(userId: Types.ObjectId, id: string): Promise<JobMatchResult>;
