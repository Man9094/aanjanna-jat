import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { sendSuccess } from "../../shared/utils/response";
import { env } from "../../config/env";
import { clearRateLimit } from "../../middleware/rate-limit";
import { isDatabaseConnectivityError } from "../../middleware/error-handler";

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
      const { username, identifier, password } = req.body;
      const loginUsername = username || identifier;
      const { token, admin } = await AuthService.login(loginUsername, password);

      // Clear failed rate-limit attempts on success
      clearRateLimit("/api/auth/login", req);

      // Set secure HttpOnly session cookie
      res.cookie(COOKIE_NAME, token, getCookieOptions(req, COOKIE_MAX_AGE));

      return sendSuccess(res, { admin, token }, 200, "Signed in successfully");
    } catch (err) {
      // Do not consume brute-force attempts if database is temporarily unreachable (503)
      if (isDatabaseConnectivityError(err)) {
        clearRateLimit("/api/auth/login", req);
      }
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
      // req.admin was already verified by authenticate middleware; avoid a duplicate DB round-trip.
      return sendSuccess(res, { admin: req.admin });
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
