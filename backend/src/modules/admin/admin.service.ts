import bcrypt from "bcryptjs";
import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";
import { invalidateAdminAuthCache } from "../../middleware/authenticate";

export class AdminService {
  static async getDashboardStats() {
    return cachedQuery("admin:stats", ["stats"], CACHE_TTL.SHORT, async () => {
      const [
        memberStatusCounts,
        recentMembers,
        totalAnnouncements,
        upiStatusCounts,
        totalDonationOrders,
        pendingGotraSubmissions,
        totalGotras,
        totalVillages,
        totalEvents,
        unreadContacts,
        bloodDonorStatusCounts,
        pendingScholarshipApplications,
        totalGalleryImages,
        totalLeaders,
        totalExecutiveMembers,
        totalSubscriptions,
        recentAuditLogs,
      ] = await Promise.all([
        prisma.member.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.member.findMany({
          where: { status: "PENDING" },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            memberId: true,
            name: true,
            gotra: true,
            village: true,
            status: true,
            createdAt: true,
          },
        }),
        prisma.announcement.count(),
        prisma.upiSubmission.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.donationOrder.count({ where: { status: "SUCCESS" } }),
        prisma.gotraSubmission.count({ where: { status: "PENDING" } }),
        prisma.gotra.count(),
        prisma.directoryLocation.count({ where: { isActive: true } }),
        prisma.event.count(),
        prisma.contactMessage.count({ where: { status: "UNREAD" } }),
        prisma.bloodDonor.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.scholarshipApplication.count({ where: { status: "PENDING" } }),
        prisma.galleryImage.count(),
        prisma.leader.count({ where: { isActive: true } }),
        prisma.executiveMember.count({ where: { isActive: true } }),
        prisma.subscription.count({ where: { isActive: true } }),
        prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 6,
          include: {
            admin: {
              select: { name: true, role: true },
            },
          },
        }),
      ]);

      const memberCounts = new Map(
        memberStatusCounts.map((row) => [row.status, row._count._all])
      );
      const pendingMembers = memberCounts.get("PENDING") ?? 0;
      const approvedMembers = memberCounts.get("APPROVED") ?? 0;
      const rejectedMembers = memberCounts.get("REJECTED") ?? 0;
      const totalMembers = pendingMembers + approvedMembers + rejectedMembers;

      const upiCounts = new Map(
        upiStatusCounts.map((row) => [row.status, row._count._all])
      );
      const pendingUpiSubmissions = upiCounts.get("PENDING_ADMIN_REVIEW") ?? 0;
      const totalDonations = upiStatusCounts.reduce(
        (sum, row) => sum + row._count._all,
        0
      );

      const donorCounts = new Map(
        bloodDonorStatusCounts.map((row) => [row.status, row._count._all])
      );
      const totalBloodDonors = donorCounts.get("APPROVED") ?? 0;
      const pendingBloodDonors = donorCounts.get("PENDING") ?? 0;

      return {
        totalMembers,
        pendingMembers,
        approvedMembers,
        rejectedMembers,
        recentMembers,
        totalAnnouncements,
        totalDonations,
        pendingUpiSubmissions,
        totalDonationOrders,
        pendingGotraSubmissions,
        totalGotras,
        totalVillages,
        totalEvents,
        unreadContacts,
        totalBloodDonors,
        pendingBloodDonors,
        pendingScholarshipApplications,
        totalGalleryImages,
        totalLeaders,
        totalExecutiveMembers,
        totalSubscriptions,
        recentAuditLogs,
      };
    });
  }

  static async listAdmins() {
    return cachedQuery("admin:users", ["admins"], CACHE_TTL.LONG, () =>
      prisma.admin.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      })
    );
  }

  private static async resolveUniqueUsername(
    preferredUsername: string | undefined,
    email: string
  ): Promise<string> {
    const base = (
      preferredUsername ||
      email.split("@")[0] ||
      "admin"
    )
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "")
      .slice(0, 40) || "admin";

    const existing = await prisma.admin.findUnique({
      where: { username: base },
    });
    if (!existing) {
      if (preferredUsername) return base;
      return base;
    }

    if (preferredUsername) {
      throw new AppError("An admin account with this username already exists.", 409);
    }

    return `${base}_${Math.floor(100 + Math.random() * 900)}`;
  }

  static async createAdmin(
    data: {
      username?: string;
      email: string;
      name: string;
      password: string;
      role: string;
    },
    actorId: string
  ) {
    const normalizedEmail = data.email.toLowerCase().trim();
    const existing = await prisma.admin.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new AppError("An admin account with this email already exists.", 409);
    }

    const username = await this.resolveUniqueUsername(
      data.username,
      normalizedEmail
    );
    const passwordHash = await bcrypt.hash(data.password, 12);

    const newAdmin = await prisma.admin.create({
      data: {
        username,
        email: normalizedEmail,
        name: data.name.trim(),
        passwordHash,
        role: data.role,
      },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    invalidateCacheTags("admins", "stats");

    await AuditService.log({
      action: "ADMIN_CREATED",
      targetType: "ADMIN",
      targetId: newAdmin.id,
      adminId: actorId,
      metadata: {
        username: newAdmin.username,
        email: newAdmin.email,
        role: newAdmin.role,
      },
    });

    return newAdmin;
  }

  static async updateAdminAccount(
    targetId: string,
    data: { isActive?: boolean; role?: string; name?: string },
    actorId: string
  ) {
    const target = await prisma.admin.findUnique({ where: { id: targetId } });
    if (!target) {
      throw new AppError("Admin account not found.", 404);
    }

    if (targetId === actorId) {
      if (data.isActive === false) {
        throw new AppError("You cannot deactivate your own account.", 400);
      }
      if (data.role && data.role !== "SUPER_ADMIN") {
        throw new AppError("You cannot demote your own Super Admin role.", 400);
      }
    }

    const updated = await prisma.admin.update({
      where: { id: targetId },
      data: {
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.role !== undefined ? { role: data.role } : {}),
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    invalidateAdminAuthCache(targetId);
    invalidateCacheTags("admins", "stats");

    await AuditService.log({
      action: "ADMIN_UPDATED",
      targetType: "ADMIN",
      targetId,
      adminId: actorId,
      metadata: {
        changes: Object.keys(data),
        isActive: updated.isActive,
        role: updated.role,
      },
    });

    return updated;
  }
}
