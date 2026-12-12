import { Request, Response, NextFunction } from "express";
import { GalleryService } from "./gallery.service";
import { sendSuccess, sendPublicSuccess } from "../../shared/utils/response";

export class GalleryController {
  static async listPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const category = req.query.category
        ? String(req.query.category)
        : undefined;
      const result = await GalleryService.listPublic(category);
      return sendPublicSuccess(res, result, 15, 60);
    } catch (err) {
      next(err);
    }
  }

  static async adminListAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await GalleryService.adminListAll();
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async createAlbum(req: Request, res: Response, next: NextFunction) {
    try {
      const album = await GalleryService.createAlbum(req.body, req.admin!.id);
      return sendSuccess(res, { album }, 201, "Gallery album created");
    } catch (err) {
      next(err);
    }
  }

  static async updateAlbum(req: Request, res: Response, next: NextFunction) {
    try {
      const album = await GalleryService.updateAlbum(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(res, { album }, 200, "Gallery album updated");
    } catch (err) {
      next(err);
    }
  }

  static async deleteAlbum(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await GalleryService.deleteAlbum(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Gallery album deleted");
    } catch (err) {
      next(err);
    }
  }

  static async createImage(req: Request, res: Response, next: NextFunction) {
    try {
      const image = await GalleryService.createImage(req.body, req.admin!.id);
      return sendSuccess(res, { image }, 201, "Gallery image added");
    } catch (err) {
      next(err);
    }
  }

  static async updateImage(req: Request, res: Response, next: NextFunction) {
    try {
      const image = await GalleryService.updateImage(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(res, { image }, 200, "Gallery image updated");
    } catch (err) {
      next(err);
    }
  }

  static async deleteImage(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await GalleryService.deleteImage(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Gallery image deleted");
    } catch (err) {
      next(err);
    }
  }
}
