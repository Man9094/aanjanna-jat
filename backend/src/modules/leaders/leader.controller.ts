import { Request, Response, NextFunction } from "express";
import { LeaderService } from "./leader.service";
import { sendSuccess, sendPublicSuccess } from "../../shared/utils/response";

export class LeaderController {
  static async listPublicLeaders(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const category = req.query.category
        ? String(req.query.category)
        : undefined;
      const leaders = await LeaderService.listPublicLeaders(category);
      return sendPublicSuccess(res, { leaders, count: leaders.length }, 15, 60);
    } catch (err) {
      next(err);
    }
  }

  static async listPublicExecutives(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const state = req.query.state ? String(req.query.state) : undefined;
      const executiveMembers =
        await LeaderService.listPublicExecutives(state);
      return sendPublicSuccess(
        res,
        {
          executiveMembers,
          count: executiveMembers.length,
        },
        15,
        60
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminListAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await LeaderService.adminListAll();
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async createLeader(req: Request, res: Response, next: NextFunction) {
    try {
      const leader = await LeaderService.createLeader(req.body, req.admin!.id);
      return sendSuccess(res, { leader }, 201, "Leader added successfully");
    } catch (err) {
      next(err);
    }
  }

  static async updateLeader(req: Request, res: Response, next: NextFunction) {
    try {
      const leader = await LeaderService.updateLeader(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(res, { leader }, 200, "Leader updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async deleteLeader(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await LeaderService.deleteLeader(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Leader removed successfully");
    } catch (err) {
      next(err);
    }
  }

  static async createExecutiveMember(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const executiveMember = await LeaderService.createExecutiveMember(
        req.body,
        req.admin!.id
      );
      return sendSuccess(
        res,
        { executiveMember },
        201,
        "Executive member added successfully"
      );
    } catch (err) {
      next(err);
    }
  }

  static async updateExecutiveMember(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const executiveMember = await LeaderService.updateExecutiveMember(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(
        res,
        { executiveMember },
        200,
        "Executive member updated successfully"
      );
    } catch (err) {
      next(err);
    }
  }

  static async deleteExecutiveMember(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await LeaderService.deleteExecutiveMember(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(
        res,
        result,
        200,
        "Executive member removed successfully"
      );
    } catch (err) {
      next(err);
    }
  }
}
