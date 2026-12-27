import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { JwtUserPayload } from "../types/user.types";

function expirySeconds(value: string): number {
  const match = /^(\d+)([smhdw])$/i.exec(value);
  if (!match) {
    throw new Error("JWT_EXPIRES_IN must be a number followed by s, m, h, d, or w.");
  }

  const amount = Number(match[1]);
  const secondsPerUnit: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24,
    w: 60 * 60 * 24 * 7,
  };
  return amount * secondsPerUnit[match[2].toLowerCase()];
}

export function signAccessToken(payload: JwtUserPayload, rememberMe = true): string {
  const maxAge = getTokenLifetimeSeconds(rememberMe);
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: maxAge });
}

export function getTokenLifetimeSeconds(rememberMe = true): number {
  return rememberMe ? expirySeconds(env.JWT_EXPIRES_IN) : 60 * 60 * 12;
}

export function verifyAccessToken(token: string): JwtUserPayload | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof payload === "string" ||
      typeof (payload as JwtPayload).sub !== "string" ||
      typeof (payload as JwtPayload).email !== "string"
    ) {
      return null;
    }
    return { sub: (payload as JwtPayload).sub as string, email: (payload as JwtPayload).email as string };
  } catch {
    return null;
  }
}
