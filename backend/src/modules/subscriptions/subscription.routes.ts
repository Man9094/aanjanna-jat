import { Router } from "express";
import { SubscriptionController } from "./subscription.controller";
import { subscribeSchema } from "./subscription.validation";
import { validateBody } from "../../middleware/validate";
import { rateLimit } from "../../middleware/rate-limit";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public: Subscribe to newsletter or portal launch waitlist
router.post(
  "/",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    maxRequests: 15,
    message: "Too many subscription requests. Please try again later.",
  }),
  validateBody(subscribeSchema),
  SubscriptionController.subscribePublic
);

// Admin: View subscriptions & waitlists
router.get(
  "/admin",
  authenticate,
  authorize("VIEWER"),
  SubscriptionController.adminList
);

// Admin: Delete subscription
router.delete(
  "/admin/:id",
  authenticate,
  authorize("ADMIN"),
  SubscriptionController.adminDelete
);

export default router;
