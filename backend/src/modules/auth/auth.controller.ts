import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { sendSuccess } from "../../shared/utils/response";
import { env } from "../../config/env";
import { clearRateLimit } from "../../middleware/rate-limit";
import { isDatabaseConnectivityError } from "../../middleware/error-handler";

const COOKIE_NAME = "admin_session";
const COOKIE_MAX_AGE = 8 * 60 * 60 * 1000; // 8 hours

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { identifier, email, username, password } = req.body;
      const loginId = identifier || username || email;
      const { token, admin } = await AuthService.login(loginId, password);

      // Clear failed rate-limit attempts on success
      clearRateLimit("/api/auth/login", req);

      // Set secure HttpOnly cookie
      res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: env.isProduction ? "none" : "lax",
        path: "/",
        maxAge: COOKIE_MAX_AGE,
      });

      return sendSuccess(res, { admin, token }, 200, "Signed in successfully");
    } catch (err) {
      // Do not consume brute-force attempts if database is temporarily unreachable (503)
      if (isDatabaseConnectivityError(err)) {
        clearRateLimit("/api/auth/login", req);
      }
      next(err);
    }
  }

  static async logout(_req: Request, res: Response, next: NextFunction) {
    try {
      res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: env.isProduction ? "none" : "lax",
        path: "/",
      });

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
