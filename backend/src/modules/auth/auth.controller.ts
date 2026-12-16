import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { sendSuccess } from "../../shared/utils/response";
import { env } from "../../config/env";
import { clearRateLimit } from "../../middleware/rate-limit";

const COOKIE_NAME = "admin_session";
const COOKIE_MAX_AGE = 8 * 60 * 60 * 1000; // 8 hours

function getCookieOptions(req: Request, maxAge?: number) {
  const forwardedProto = req.headers["x-forwarded-proto"]
    ?.toString()
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isHttps = req.secure || forwardedProto === "https";

  return {
    httpOnly: true,
    secure: env.isProduction && isHttps,
    sameSite: "lax" as const,
    path: "/",
    ...(maxAge !== undefined ? { maxAge } : {}),
  };
}

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password } = req.body;
      const { token, admin } = await AuthService.login(username, password);

      // Clear failed rate-limit attempts on success
      clearRateLimit("/api/auth/login", req);

      // Set secure HttpOnly session cookie
      res.cookie(COOKIE_NAME, token, getCookieOptions(req, COOKIE_MAX_AGE));

      return sendSuccess(res, { admin, token }, 200, "Signed in successfully");
    } catch (err) {
      next(err);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      res.clearCookie(COOKIE_NAME, getCookieOptions(req));

      return sendSuccess(res, { loggedOut: true }, 200, "Signed out successfully");
    } catch (err) {
      next(err);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      const admin = await AuthService.getMe(req.admin!.id);
      return sendSuccess(res, { admin });
    } catch (err) {
      next(err);
    }
  }

  static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await AuthService.changePassword(
        req.admin!.id,
        currentPassword,
        newPassword
      );
      return sendSuccess(res, result, 200, "Password changed successfully");
    } catch (err) {
      next(err);
    }
  }
}
