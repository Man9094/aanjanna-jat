import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export class ContactService {
  static async submitMessage(
    data: {
      name: string;
      phone: string;
      email?: string;
      subject: string;
      message: string;
    },
    ipAddress?: string
  ) {
    const created = await prisma.contactMessage.create({
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        subject: data.subject.trim(),
        message: data.message.trim(),
        status: "UNREAD",
        ipAddress: ipAddress || null,
      },
    });
    invalidateCacheTags("contacts", "stats");
    return created;
  }

  static async adminList(options: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, Math.min(100, options.limit || 25));
    const skip = (page - 1) * limit;
    const statusKey =
      options.status && ["UNREAD", "READ", "RESOLVED"].includes(options.status)
        ? options.status
        : "";
    const searchKey = options.search?.trim() || "";
    const cacheKey = `contacts:admin:${statusKey}:${searchKey.toLowerCase()}:${page}:${limit}`;

    return cachedQuery(cacheKey, ["contacts"], CACHE_TTL.SHORT, async () => {
      const where: Record<string, unknown> = {};
      if (statusKey) {
        where.status = statusKey;
      }

      if (searchKey.length > 0) {
        where.OR = [
          { name: { contains: searchKey, mode: "insensitive" } },
          { phone: { contains: searchKey } },
          { email: { contains: searchKey, mode: "insensitive" } },
          { subject: { contains: searchKey, mode: "insensitive" } },
          { message: { contains: searchKey, mode: "insensitive" } },
        ];
      }

      const [messages, total, unreadCount] = await Promise.all([
        prisma.contactMessage.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.contactMessage.count({ where }),
        prisma.contactMessage.count({ where: { status: "UNREAD" } }),
      ]);

      return {
        messages,
        total,
        unreadCount,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    });
  }

  static async updateStatus(
    id: string,
    data: { status: "UNREAD" | "READ" | "RESOLVED"; adminNote?: string },
    adminId: string
  ) {
    const existing = await prisma.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Contact message not found.", 404);
    }

    const updated = await prisma.contactMessage.update({
      where: { id },
      data: {
        status: data.status,
        ...(data.adminNote !== undefined
          ? { adminNote: data.adminNote.trim() || null }
          : {}),
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
    });

    invalidateCacheTags("contacts", "stats");

    await AuditService.log({
      action: "CONTACT_STATUS_UPDATED",
      targetType: "CONTACT_MESSAGE",
      targetId: id,
      adminId,
      metadata: { status: updated.status, subject: updated.subject },
    });

    return updated;
  }

  static async deleteMessage(id: string, adminId: string) {
    const existing = await prisma.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Contact message not found.", 404);
    }

    await prisma.contactMessage.delete({ where: { id } });
    invalidateCacheTags("contacts", "stats");

    await AuditService.log({
      action: "CONTACT_DELETED",
      targetType: "CONTACT_MESSAGE",
      targetId: id,
      adminId,
      metadata: { sender: existing.name, subject: existing.subject },
    });

    return { deleted: true, id };
  }
}
