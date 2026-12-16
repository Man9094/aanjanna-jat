import { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors/AppError";
import { env } from "../config/env";

export interface PrismaLikeError extends Error {
  code?: string;
}

export function isDatabaseConnectivityError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const { code = "", message = "" } = err as PrismaLikeError;
  if (code === "P1001" || code === "P1002" || code === "P1017") {
    return true;
  }
  return (
    code === "P2010" &&
    (message.includes("Server selection timeout") ||
      message.includes("No available servers") ||
      message.includes("received fatal alert: InternalError"))
  );
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  // Handle SyntaxError from malformed JSON
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      error: "Malformed JSON request body.",
    });
  }

  // Handle MongoDB Atlas / Prisma connectivity failures cleanly without leaking internals
  if (isDatabaseConnectivityError(err as PrismaLikeError)) {
    console.error("[Backend Error][DB Connectivity]:", err);
    return res.status(503).json({
      success: false,
      error:
        "Database connection timed out while connecting to MongoDB Atlas. Confirm the cluster is active (not paused) and your current IP or 0.0.0.0/0 (for dev) is allowed under Atlas Network Access.",
    });
  }

  // Unknown internal server error
  console.error("[Backend Error]:", err);

  const responseMessage = env.isProduction
    ? "Internal server error"
    : err.message || "Internal server error";

  return res.status(500).json({
    success: false,
    error: responseMessage,
  });
}
