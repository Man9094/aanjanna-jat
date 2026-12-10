import { Router } from "express";
import { GalleryController } from "./gallery.controller";
import {
  createGalleryAlbumSchema,
  updateGalleryAlbumSchema,
  createGalleryImageSchema,
  updateGalleryImageSchema,
} from "./gallery.validation";
import { validateBody } from "../../middleware/validate";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

const router = Router();

// Public: List published gallery images & albums
router.get("/", GalleryController.listPublic);

// Admin: List all gallery records
router.get(
  "/admin",
  authenticate,
  authorize("VIEWER"),
  GalleryController.adminListAll
);

// Admin: Album CRUD
router.post(
  "/admin/albums",
  authenticate,
  authorize("EDITOR"),
  validateBody(createGalleryAlbumSchema),
  GalleryController.createAlbum
);

router.patch(
  "/admin/albums/:id",
  authenticate,
  authorize("EDITOR"),
  validateBody(updateGalleryAlbumSchema),
  GalleryController.updateAlbum
);

router.delete(
  "/admin/albums/:id",
  authenticate,
  authorize("ADMIN"),
  GalleryController.deleteAlbum
);

// Admin: Image CRUD
router.post(
  "/admin/images",
  authenticate,
  authorize("EDITOR"),
  validateBody(createGalleryImageSchema),
  GalleryController.createImage
);

router.patch(
  "/admin/images/:id",
  authenticate,
  authorize("EDITOR"),
  validateBody(updateGalleryImageSchema),
  GalleryController.updateImage
);

router.delete(
  "/admin/images/:id",
  authenticate,
  authorize("ADMIN"),
  GalleryController.deleteImage
);

export default router;
