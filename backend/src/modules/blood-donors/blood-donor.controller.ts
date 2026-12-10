import { Request, Response, NextFunction } from "express";
import { BloodDonorService } from "./blood-donor.service";
import { sendSuccess } from "../../shared/utils/response";

export class BloodDonorController {
  static async searchPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const { bloodGroup, location } = req.query;
      const result = await BloodDonorService.searchPublicDonors({
        bloodGroup: bloodGroup ? String(bloodGroup) : undefined,
        location: location ? String(location) : undefined,
      });
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async registerPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const donor = await BloodDonorService.registerDonor(req.body);
      return sendSuccess(
        res,
        { donor },
        201,
        "Blood donor registration received and pending verification."
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminList(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, bloodGroup, search, page, limit } = req.query;
      const result = await BloodDonorService.adminList({
        status: status ? String(status) : undefined,
        bloodGroup: bloodGroup ? String(bloodGroup) : undefined,
        search: search ? String(search) : undefined,
        page: page ? parseInt(String(page), 10) : undefined,
        limit: limit ? parseInt(String(limit), 10) : undefined,
      });
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async adminReview(req: Request, res: Response, next: NextFunction) {
    try {
      const donor = await BloodDonorService.reviewDonor(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(res, { donor }, 200, "Blood donor record updated");
    } catch (err) {
      next(err);
    }
  }

  static async adminDelete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BloodDonorService.deleteDonor(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Blood donor record deleted");
    } catch (err) {
      next(err);
    }
  }
}
