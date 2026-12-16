import { Response } from "express";

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  message?: string
) {
  return res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    data,
  });
}

export function sendPublicSuccess<T>(
  res: Response,
  data: T,
  maxAgeSec = 15,
  swrSec = 60
) {
  res.setHeader(
    "Cache-Control",
    `public, max-age=${maxAgeSec}, stale-while-revalidate=${swrSec}`
  );
  return sendSuccess(res, data, 200);
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  errors?: unknown
) {
  return res.status(statusCode).json({
    success: false,
    error: message,
    ...(errors ? { errors } : {}),
  });
}
