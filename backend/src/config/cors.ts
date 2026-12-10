import cors from "cors";
import { env } from "./env";

const allowedOrigins = new Set<string>([
  ...env.FRONTEND_ORIGINS,
  ...(env.isProduction
    ? []
    : ["http://localhost:3000", "http://127.0.0.1:3000"]),
]);

export const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server SSR, curl, mobile apps)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.trim().replace(/\/$/, "");
    if (allowedOrigins.has(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS origin not allowed: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "x-razorpay-signature",
  ],
  exposedHeaders: ["Set-Cookie"],
};
