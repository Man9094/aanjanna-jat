import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const rawFrontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const frontendOrigins = rawFrontendOrigin
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const razorpayKeyId = (process.env.RAZORPAY_KEY_ID || "").trim();
const razorpayKeySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
const razorpayWebhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();

const isPlaceholder = (val: string) =>
  !val ||
  val.toLowerCase().includes("placeholder") ||
  val.toLowerCase().includes("your_");

const resolvedAdminUsername = (
  process.env.AUTHORIZED_ADMIN_USERNAME ||
  process.env.ADMIN_USERNAME ||
  "admin"
)
  .trim()
  .toLowerCase();

export const env = {
  PORT: parseInt(process.env.PORT || "5000", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL:
    process.env.DATABASE_URL ||
    "mongodb+srv://username:password@cluster0.mongodb.net/aanjanna_jat?retryWrites=true&w=majority",
  JWT_SECRET:
    process.env.JWT_SECRET || "fallback-secret-for-dev-only-min-32-chars",
  FRONTEND_ORIGIN: frontendOrigins[0] || "http://localhost:3000",
  FRONTEND_ORIGINS: frontendOrigins,
  AUTHORIZED_ADMIN_USERNAME: resolvedAdminUsername,
  ADMIN_USERNAME: resolvedAdminUsername,
  INITIAL_ADMIN_EMAIL: (
    process.env.INITIAL_ADMIN_EMAIL || "admin@aanjanajat.org"
  )
    .trim()
    .toLowerCase(),
  INITIAL_ADMIN_NAME: (process.env.INITIAL_ADMIN_NAME || "Administrator").trim(),
  INITIAL_ADMIN_PASSWORD:
    process.env.INITIAL_ADMIN_PASSWORD ||
    process.env.ADMIN_PASSWORD ||
    "Ajn!7vQ#29mL@Kp4xR8z",
  RAZORPAY_KEY_ID: razorpayKeyId,
  RAZORPAY_KEY_SECRET: razorpayKeySecret,
  RAZORPAY_WEBHOOK_SECRET: razorpayWebhookSecret,
  isRazorpayConfigured:
    !isPlaceholder(razorpayKeyId) && !isPlaceholder(razorpayKeySecret),
  isWebhookConfigured: !isPlaceholder(razorpayWebhookSecret),
  isProduction: process.env.NODE_ENV === "production",
};
