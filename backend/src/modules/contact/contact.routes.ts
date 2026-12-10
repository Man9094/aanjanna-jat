import { Router } from "express";
import { ContactController } from "./contact.controller";
import {
  submitContactSchema,
  updateContactStatusSchema,
} from "./contact.validation";
import { validateBody } from "../../middleware/validate";
import { rateLimit } from "../../middleware/rate-limit";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public: Submit contact inquiry
router.post(
  "/",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
    message: "Too many contact submissions. Please try again later.",
  }),
  validateBody(submitContactSchema),
  ContactController.submitPublic
);

// Admin: View contact inquiries
router.get(
  "/admin",
  authenticate,
  authorize("VIEWER"),
  ContactController.adminList
);

// Admin: Update inquiry status (EDITOR+)
router.patch(
  "/admin/:id",
  authenticate,
  authorize("EDITOR"),
  validateBody(updateContactStatusSchema),
  ContactController.adminUpdateStatus
);

// Admin: Delete inquiry (ADMIN+)
router.delete(
  "/admin/:id",
  authenticate,
  authorize("ADMIN"),
  ContactController.adminDelete
);

export default router;
