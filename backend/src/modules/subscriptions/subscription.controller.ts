import { Request, Response, NextFunction } from "express";
import { SubscriptionService } from "./subscription.service";
import { sendSuccess } from "../../shared/utils/response";

export class SubscriptionController {
  static async subscribePublic(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const subscription = await SubscriptionService.subscribe(req.body);
      return sendSuccess(
        res,
        {
          id: subscription.id,
          email: subscription.email,
          source: subscription.source,
        },
        201,
        "Subscribed successfully for official Mahasabha notifications."
      );
    } catch (err) {
      next(err);
    }
  }

  static async adminList(req: Request, res: Response, next: NextFunction) {
    try {
      const source = req.query.source ? String(req.query.source) : undefined;
      const result = await SubscriptionService.adminList(source);
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async adminDelete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await SubscriptionService.deleteSubscription(
        req.params.id,
        req.admin!.id
      );
      return sendSuccess(res, result, 200, "Subscription deleted");
    } catch (err) {
      next(err);
    }
  }
}
