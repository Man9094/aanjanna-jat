import express, { Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { corsOptions } from "./config/cors";
import { compressJson } from "./middleware/compress";
import { errorHandler } from "./middleware/error-handler";
import authRoutes from "./modules/auth/auth.routes";
import adminRoutes from "./modules/admin/admin.routes";
import memberRoutes from "./modules/members/member.routes";
import announcementRoutes from "./modules/announcements/announcement.routes";
import paymentRoutes from "./modules/payments/payment.routes";
import auditRoutes from "./modules/audit/audit.routes";
import gotraRoutes from "./modules/gotras/gotra.routes";
import directoryRoutes from "./modules/directory/directory.routes";
import eventRoutes from "./modules/events/event.routes";
import contactRoutes from "./modules/contact/contact.routes";
import bloodDonorRoutes from "./modules/blood-donors/blood-donor.routes";
import scholarshipRoutes from "./modules/scholarships/scholarship.routes";
import galleryRoutes from "./modules/gallery/gallery.routes";
import leaderRoutes from "./modules/leaders/leader.routes";
import subscriptionRoutes from "./modules/subscriptions/subscription.routes";

export const app = express();

// Security Headers via Helmet
app.use(helmet());

// Security Headers additions
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// CORS (supports comma-separated FRONTEND_ORIGIN list)
app.use(cors(corsOptions));

// Cookie Parser
app.use(cookieParser());

// Body Parsers (captures raw buffer for cryptographic Razorpay webhook verification)
app.use(
  express.json({
    limit: "2mb",
    verify: (req: Request, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Gzip compression for JSON payloads >= 1 KB
app.use(compressJson);

// Health Check
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Core & Community API Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/gotras", gotraRoutes);
app.use("/api/directory", directoryRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/blood-donors", bloodDonorRoutes);
app.use("/api/scholarships", scholarshipRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/leaders", leaderRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

// 404 Handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "API route not found" });
});

// Centralized Error Handler
app.use(errorHandler);
