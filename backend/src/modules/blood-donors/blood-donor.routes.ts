import { Router } from "express";
import { BloodDonorController } from "./blood-donor.controller";
import {
  registerDonorSchema,
  reviewDonorSchema,
} from "./blood-donor.validation";
import { validateBody } from "../../middleware/validate";
import { rateLimit } from "../../middleware/rate-limit";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public: Search verified blood donors & community stats
router.get("/", BloodDonorController.searchPublic);

// Public: Register as a blood donor
router.post(
  "/register",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    maxRequests: 15,
    message: "Too many blood donor registrations. Please try again later.",
  }),
  validateBody(registerDonorSchema),
  BloodDonorController.registerPublic
);

// Admin: List & filter blood donors
router.get(
  "/admin",
  authenticate,
  authorize("VIEWER"),
  BloodDonorController.adminList
);

// Admin: Approve / Reject / Update availability (ADMIN+)
router.patch(
  "/admin/:id/review",
  authenticate,
  authorize("ADMIN"),
  validateBody(reviewDonorSchema),
  BloodDonorController.adminReview
);

// Admin: Delete donor entry (ADMIN+)
router.delete(
  "/admin/:id",
  authenticate,
  authorize("ADMIN"),
  BloodDonorController.adminDelete
);

export default router;
