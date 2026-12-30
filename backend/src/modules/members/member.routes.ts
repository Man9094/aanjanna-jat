import { Router } from "express";
import { MemberController } from "./member.controller";
import {
  createMemberSchema,
  updateMemberSchema,
  reviewMemberSchema,
  updateMemberStatusSchema,
  updateAdminNoteSchema,
} from "./member.validation";
import { validateBody } from "../../middleware/validate";
import { rateLimit } from "../../middleware/rate-limit";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public registration endpoint
router.post(
  "/",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    maxRequests: 20,
    message: "Too many membership submissions. Please try again later.",
  }),
  validateBody(createMemberSchema),
  MemberController.register
);

// Protected Admin Endpoints
router.get("/export", authenticate, authorize("VIEWER"), MemberController.exportCsv);
router.get("/", authenticate, authorize("VIEWER"), MemberController.list);
router.get("/:id", authenticate, authorize("VIEWER"), MemberController.getById);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateBody(updateMemberSchema),
  MemberController.update
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  MemberController.delete
);

router.post(
  "/:id/approve",
  authenticate,
  authorize("ADMIN"),
  validateBody(reviewMemberSchema),
  MemberController.approve
);

router.post(
  "/:id/reject",
  authenticate,
  authorize("ADMIN"),
  validateBody(reviewMemberSchema),
  MemberController.reject
);

router.patch(
  "/:id/status",
  authenticate,
  authorize("ADMIN"),
  validateBody(updateMemberStatusSchema),
  MemberController.updateStatus
);

router.patch(
  "/:id/note",
  authenticate,
  authorize("ADMIN"),
  validateBody(updateAdminNoteSchema),
  MemberController.updateNote
);

export default router;
