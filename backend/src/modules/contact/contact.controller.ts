import { Request, Response, NextFunction } from "express";
import { ContactService } from "./contact.service";
import { sendSuccess } from "../../shared/utils/response";

export class ContactController {
  static async submitPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const ip =
        (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
        req.socket.remoteAddress ||
        "unknown";
      const contact = await ContactService.submitMessage(req.body, ip);
      return sendSuccess(
        res,
        { id: contact.id, status: contact.status },
        201,
        "Your message has been received by the Mahasabha office."
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminList(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, search, page, limit } = req.query;
      const result = await ContactService.adminList({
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

  static async adminUpdateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const message = await ContactService.updateStatus(
        req.params.id,
        req.body,
        req.admin!.id
      );
      return sendSuccess(
        res,
        { message },
        200,
        "Contact inquiry status updated"
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminDelete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ContactService.deleteMessage(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Contact message deleted");
    } catch (err) {
      next(err);
    }
  }
}
