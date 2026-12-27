import { JwtUserPayload } from "./user.types";
import { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      auth?: JwtUserPayload & { userId: Types.ObjectId };
    }
  }
}

export {};
