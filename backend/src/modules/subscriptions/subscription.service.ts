import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export class SubscriptionService {
  static async subscribe(data: {
    email: string;
    source?: string;
    name?: string;
    phone?: string;
  }) {
    const email = data.email.trim().toLowerCase();
    const source = data.source || "newsletter";

    const record = await prisma.subscription.upsert({
      where: {
        email_source: {
          email,
          source,
        },
      },
      create: {
        email,
        source,
        name: data.name?.trim() || null,
        phone: data.phone?.trim() || null,
        isActive: true,
      },
      update: {
        isActive: true,
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.phone ? { phone: data.phone.trim() } : {}),
      },
    });

    invalidateCacheTags("subscriptions", "stats");
    return record;
  }

  static async adminList(source?: string) {
    return cachedQuery(
      `subscriptions:admin:${source || "all"}`,
      ["subscriptions"],
      CACHE_TTL.SHORT,
      async () => {
        const where = source && source !== "all" ? { source } : undefined;
        const subscriptions = await prisma.subscription.findMany({
          where,
          orderBy: { createdAt: "desc" },
        });

        return {
          subscriptions,
          total: subscriptions.length,
        };
      }
    );
  }

  static async deleteSubscription(id: string, adminId: string) {
    const existing = await prisma.subscription.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Subscription record not found.", 404);
    }

    await prisma.subscription.delete({ where: { id } });
    invalidateCacheTags("subscriptions", "stats");

    await AuditService.log({
      action: "SUBSCRIPTION_DELETED",
      targetType: "SUBSCRIPTION",
      targetId: id,
      adminId,
      metadata: { email: existing.email, source: existing.source },
    });

    return { deleted: true, id };
  }
}
