import { Request, Response, NextFunction } from "express";
import { MemberService } from "./member.service";
import { sendSuccess } from "../../shared/utils/response";

export class MemberController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await MemberService.registerMember(req.body);
      return sendSuccess(
        res,
        result,
        201,
        "Membership application submitted successfully"
      );
    } catch (err) {
      next(err);
    }
  }

  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, gotra, village, district, startDate, endDate, search, page, limit } = req.query;
      const result = await MemberService.listMembers({
        status: status as string,
        gotra: gotra as string,
        village: village as string,
        district: district as string,
        startDate: startDate as string,
        endDate: endDate as string,
        search: search as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, reviewNote, adminNote } = req.body;
      const member = await MemberService.updateStatus(
        req.params.id,
        req.admin!.id,
        status,
        reviewNote,
        adminNote
      );
      return sendSuccess(res, { member }, 200, "Member status updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async updateNote(req: Request, res: Response, next: NextFunction) {
    try {
      const { adminNote } = req.body;
      const member = await MemberService.updateAdminNote(
        req.params.id,
        req.admin!.id,
        adminNote
      );
      return sendSuccess(res, { member }, 200, "Admin note updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async exportCsv(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, gotra, village, district, startDate, endDate, search } = req.query;
      const csv = await MemberService.exportMembersCsv({
        status: status as string,
        gotra: gotra as string,
        village: village as string,
        district: district as string,
        startDate: startDate as string,
        endDate: endDate as string,
        search: search as string,
      });

      const filename = `aanjanna_membership_applications_${new Date().toISOString().split("T")[0]}.csv`;
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const member = await MemberService.getMemberById(req.params.id);
      return sendSuccess(res, { member });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const member = await MemberService.updateMember(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(res, { member }, 200, "Member updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await MemberService.deleteMember(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Member deleted successfully");
    } catch (err) {
      next(err);
    }
  }

  static async approve(req: Request, res: Response, next: NextFunction) {
    try {
      const member = await MemberService.approveMember(
        req.params.id,
        req.admin!.id,
        req.body?.note
      );
      return sendSuccess(res, { member }, 200, "Member approved successfully");
    } catch (err) {
      next(err);
    }
  }

  static async reject(req: Request, res: Response, next: NextFunction) {
    try {
      const member = await MemberService.rejectMember(
        req.params.id,
        req.admin!.id,
        req.body?.note
      );
      return sendSuccess(res, { member }, 200, "Member rejected successfully");
    } catch (err) {
      next(err);
    }
  }

  static async verifyCard(req: Request, res: Response, next: NextFunction) {
    try {
      const card = await MemberService.verifyOfficialCard(req.params.memberId);
      return sendSuccess(res, { verified: true, card });
    } catch (err) {
      next(err);
    }
  }
}
