import zlib from "node:zlib";
import { Request, Response, NextFunction } from "express";

const MIN_COMPRESS_BYTES = 1024;

/**
 * Lightweight zero-dependency gzip compression middleware for JSON responses >= 1 KB.
 * Cuts large payload transfer time (e.g., verified Gotra list) with negligible CPU overhead.
 */
export function compressJson(req: Request, res: Response, next: NextFunction) {
  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  if (!acceptEncoding.includes("gzip")) {
    return next();
  }

  const originalJson = res.json.bind(res);

  res.json = ((body: unknown) => {
    if (res.headersSent || res.statusCode === 204 || res.statusCode === 304) {
      return originalJson(body);
    }

    const serialized = JSON.stringify(body);
    if (Buffer.byteLength(serialized, "utf8") < MIN_COMPRESS_BYTES) {
      return originalJson(body);
    }

    const compressed = zlib.gzipSync(serialized);
    res.setHeader("Content-Encoding", "gzip");
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.send(compressed);
  }) as Response["json"];

  next();
}
