import { Router } from "express";
import { ScholarshipController } from "./scholarship.controller";
import {
  createScholarshipProgramSchema,
  updateScholarshipProgramSchema,
  applyScholarshipSchema,
  reviewScholarshipApplicationSchema,
} from "./scholarship.validation";
import { validateBody } from "../../middleware/validate";
import { rateLimit } from "../../middleware/rate-limit";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public: List active scholarship programs
router.get("/programs", ScholarshipController.listPublicPrograms);

// Public: Apply for a scholarship
router.post(
  "/apply",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    maxRequests: 15,
    message: "Too many scholarship applications. Please try again later.",
  }),
  validateBody(applyScholarshipSchema),
  ScholarshipController.applyPublic
);

// Admin: Manage scholarship programs
router.get(
  "/admin/programs",
  authenticate,
  authorize("VIEWER"),
  ScholarshipController.adminListPrograms
);

router.post(
  "/admin/programs",
  authenticate,
  authorize("ADMIN"),
  validateBody(createScholarshipProgramSchema),
  ScholarshipController.adminCreateProgram
);

router.patch(
  "/admin/programs/:id",
  authenticate,
  authorize("ADMIN"),
  validateBody(updateScholarshipProgramSchema),
  ScholarshipController.adminUpdateProgram
);

router.delete(
  "/admin/programs/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  ScholarshipController.adminDeleteProgram
);

// Admin: Review student applications
router.get(
  "/admin/applications",
  authenticate,
  authorize("VIEWER"),
  ScholarshipController.adminListApplications
);

router.post(
  "/admin/applications/:id/review",
  authenticate,
  authorize("ADMIN"),
  validateBody(reviewScholarshipApplicationSchema),
  ScholarshipController.adminReviewApplication
);

export default router;
