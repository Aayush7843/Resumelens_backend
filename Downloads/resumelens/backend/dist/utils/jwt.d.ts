import { JwtUserPayload } from "../types/user.types";
export declare function signAccessToken(payload: JwtUserPayload, rememberMe?: boolean): string;
export declare function getTokenLifetimeSeconds(rememberMe?: boolean): number;
export declare function verifyAccessToken(token: string): JwtUserPayload | null;
