import { Request, Response, NextFunction } from "express";
import { ScholarshipService } from "./scholarship.service";
import { sendSuccess, sendPublicSuccess } from "../../shared/utils/response";

export class ScholarshipController {
  static async listPublicPrograms(
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const programs = await ScholarshipService.listActivePrograms();
      return sendPublicSuccess(res, { programs, count: programs.length }, 30, 120);
    } catch (err) {
      next(err);
    }
  }

  static async applyPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await ScholarshipService.submitApplication(req.body);
      return sendSuccess(
        res,
        { application },
        201,
        "Scholarship application submitted successfully for committee review."
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminListPrograms(
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const programs = await ScholarshipService.adminListPrograms();
      return sendSuccess(res, { programs, count: programs.length });
    } catch (err) {
      next(err);
    }
  }

  static async adminCreateProgram(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const program = await ScholarshipService.createProgram(
        req.body,
        req.admin!.id
      );
      return sendSuccess(
        res,
        { program },
        201,
        "Scholarship program created"
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminUpdateProgram(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const program = await ScholarshipService.updateProgram(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(res, { program }, 200, "Scholarship program updated");
    } catch (err) {
      next(err);
    }
  }

  static async adminDeleteProgram(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await ScholarshipService.deleteProgram(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Scholarship program deleted");
    } catch (err) {
      next(err);
    }
  }

  static async adminListApplications(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { status, search, page, limit } = req.query;
      const result = await ScholarshipService.adminListApplications({
        status: status ? String(status) : undefined,
        search: search ? String(search) : undefined,
        page: page ? parseInt(String(page), 10) : undefined,
        limit: limit ? parseInt(String(limit), 10) : undefined,
      });
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async adminReviewApplication(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { status, note } = req.body;
      const application = await ScholarshipService.reviewApplication(
        req.params.id,
        status,
        req.admin!.id,
        note
      );
      return sendSuccess(
        res,
        { application },
        200,
        `Scholarship application ${status.toLowerCase()}`
      );
    } catch (err) {
      next(err);
    }
  }
}
