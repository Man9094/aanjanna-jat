import { Router } from "express";
import { LeaderController } from "./leader.controller";
import {
  createLeaderSchema,
  updateLeaderSchema,
  createExecutiveMemberSchema,
  updateExecutiveMemberSchema,
} from "./leader.validation";
import { validateBody } from "../../middleware/validate";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public: List national/wing leaders & state executive council members
router.get("/", LeaderController.listPublicLeaders);
router.get("/executives", LeaderController.listPublicExecutives);

// Admin: View all leaders & executive members
router.get(
  "/admin",
  authenticate,
  authorize("VIEWER"),
  LeaderController.adminListAll
);

// Admin: State Executive Council CRUD (must precede /admin/:id)
router.post(
  "/admin/executives",
  authenticate,
  authorize("ADMIN"),
  validateBody(createExecutiveMemberSchema),
  LeaderController.createExecutiveMember
);

router.patch(
  "/admin/executives/:id",
  authenticate,
  authorize("ADMIN"),
  validateBody(updateExecutiveMemberSchema),
  LeaderController.updateExecutiveMember
);

router.delete(
  "/admin/executives/:id",
  authenticate,
  authorize("ADMIN"),
  LeaderController.deleteExecutiveMember
);

// Admin: Leadership Committee CRUD
router.post(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  validateBody(createLeaderSchema),
  LeaderController.createLeader
);

router.patch(
  "/admin/:id",
  authenticate,
  authorize("ADMIN"),
  validateBody(updateLeaderSchema),
  LeaderController.updateLeader
);

router.delete(
  "/admin/:id",
  authenticate,
  authorize("ADMIN"),
  LeaderController.deleteLeader
);

export default router;
