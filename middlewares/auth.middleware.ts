
import { Request, Response, NextFunction } from "express";
import { auth } from "../auth.js";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const headers = new Headers();

    if (req.headers.cookie) {
      headers.set("cookie", req.headers.cookie);
    }

    if (req.headers.authorization) {
      headers.set("authorization", req.headers.authorization);
    }

    const session = await auth.api.getSession({
      headers,
    });

    if (!session) {
      res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
      return;
    }

    req.user = {
      id: session.user.id,
      role:
        (session.user as typeof session.user & { role?: string }).role ||
        "user",
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
};

export default authMiddleware;
