import { Request, Response } from "express";
export declare function upload(request: Request, response: Response): Promise<void>;
export declare function quickScan(request: Request, response: Response): Promise<void>;
export declare function analyze(request: Request, response: Response): Promise<void>;
export declare function claim(request: Request, response: Response): Promise<void>;
export declare function history(request: Request, response: Response): Promise<void>;
export declare function getReport(request: Request, response: Response): Promise<void>;
export declare function removeReport(request: Request, response: Response): Promise<void>;
