import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export class LeaderService {
  static async listPublicLeaders(category?: string) {
    return cachedQuery(
      `leaders:public:${category || "all"}`,
      ["leaders"],
      CACHE_TTL.LONG,
      () =>
        prisma.leader.findMany({
          where: {
            isActive: true,
            ...(category && category !== "all" ? { category } : {}),
          },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })
    );
  }

  static async listPublicExecutives(state?: string) {
    return cachedQuery(
      `leaders:exec:${state || "all"}`,
      ["leaders"],
      CACHE_TTL.LONG,
      () =>
        prisma.executiveMember.findMany({
          where: {
            isActive: true,
            ...(state && state !== "all" ? { state } : {}),
          },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })
    );
  }

  static async adminListAll() {
    return cachedQuery("leaders:admin", ["leaders"], CACHE_TTL.LONG, async () => {
      const [leaders, executiveMembers] = await Promise.all([
        prisma.leader.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.executiveMember.findMany({
          orderBy: [{ state: "asc" }, { sortOrder: "asc" }],
        }),
      ]);

      return { leaders, executiveMembers };
    });
  }

  static async createLeader(data: any, adminId: string) {
    const leader = await prisma.leader.create({
      data: {
        name: data.name.trim(),
        nameHi: data.nameHi.trim(),
        nameGu: data.nameGu?.trim() || null,
        designation: data.designation.trim(),
        designationHi: data.designationHi.trim(),
        designationGu: data.designationGu?.trim() || null,
        bio: data.bio.trim(),
        bioHi: data.bioHi?.trim() || null,
        image: data.image?.trim() || null,
        phone: data.phone?.trim() || null,
        email: data.email?.trim() || null,
        facebookUrl: data.facebookUrl?.trim() || null,
        twitterUrl: data.twitterUrl?.trim() || null,
        instagramUrl: data.instagramUrl?.trim() || null,
        linkedinUrl: data.linkedinUrl?.trim() || null,
        category: data.category || "national",
        sortOrder: data.sortOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });

    invalidateCacheTags("leaders", "stats");

    await AuditService.log({
      action: "LEADER_CREATED",
      targetType: "LEADER",
      targetId: leader.id,
      adminId,
      metadata: { name: leader.name, designation: leader.designation },
    });

    return leader;
  }

  static async updateLeader(id: string, data: any, adminId: string) {
    const existing = await prisma.leader.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Leader record not found.", 404);
    }

    const updated = await prisma.leader.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.nameHi !== undefined ? { nameHi: data.nameHi.trim() } : {}),
        ...(data.nameGu !== undefined
          ? { nameGu: data.nameGu?.trim() || null }
          : {}),
        ...(data.designation !== undefined
          ? { designation: data.designation.trim() }
          : {}),
        ...(data.designationHi !== undefined
          ? { designationHi: data.designationHi.trim() }
          : {}),
        ...(data.designationGu !== undefined
          ? { designationGu: data.designationGu?.trim() || null }
          : {}),
        ...(data.bio !== undefined ? { bio: data.bio.trim() } : {}),
        ...(data.bioHi !== undefined
          ? { bioHi: data.bioHi?.trim() || null }
          : {}),
        ...(data.image !== undefined
          ? { image: data.image?.trim() || null }
          : {}),
        ...(data.phone !== undefined
          ? { phone: data.phone?.trim() || null }
          : {}),
        ...(data.email !== undefined
          ? { email: data.email?.trim() || null }
          : {}),
        ...(data.facebookUrl !== undefined
          ? { facebookUrl: data.facebookUrl?.trim() || null }
          : {}),
        ...(data.twitterUrl !== undefined
          ? { twitterUrl: data.twitterUrl?.trim() || null }
          : {}),
        ...(data.instagramUrl !== undefined
          ? { instagramUrl: data.instagramUrl?.trim() || null }
          : {}),
        ...(data.linkedinUrl !== undefined
          ? { linkedinUrl: data.linkedinUrl?.trim() || null }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    invalidateCacheTags("leaders", "stats");

    await AuditService.log({
      action: "LEADER_UPDATED",
      targetType: "LEADER",
      targetId: id,
      adminId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  }

  static async deleteLeader(id: string, adminId: string) {
    const existing = await prisma.leader.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Leader record not found.", 404);
    }

    await prisma.leader.delete({ where: { id } });
    invalidateCacheTags("leaders", "stats");

    await AuditService.log({
      action: "LEADER_DELETED",
      targetType: "LEADER",
      targetId: id,
      adminId,
      metadata: { deletedName: existing.name },
    });

    return { deleted: true, id };
  }

  static async createExecutiveMember(data: any, adminId: string) {
    const member = await prisma.executiveMember.create({
      data: {
        name: data.name.trim(),
        nameHi: data.nameHi.trim(),
        nameGu: data.nameGu?.trim() || null,
        designation: data.designation.trim(),
        designationHi: data.designationHi.trim(),
        designationGu: data.designationGu?.trim() || null,
        state: data.state,
        district: data.district.trim(),
        phone: data.phone?.trim() || null,
        image: data.image?.trim() || null,
        sortOrder: data.sortOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });

    invalidateCacheTags("leaders", "stats");

    await AuditService.log({
      action: "EXECUTIVE_MEMBER_CREATED",
      targetType: "EXECUTIVE_MEMBER",
      targetId: member.id,
      adminId,
      metadata: { name: member.name, state: member.state },
    });

    return member;
  }

  static async updateExecutiveMember(id: string, data: any, adminId: string) {
    const existing = await prisma.executiveMember.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Executive member record not found.", 404);
    }

    const updated = await prisma.executiveMember.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.nameHi !== undefined ? { nameHi: data.nameHi.trim() } : {}),
        ...(data.nameGu !== undefined
          ? { nameGu: data.nameGu?.trim() || null }
          : {}),
        ...(data.designation !== undefined
          ? { designation: data.designation.trim() }
          : {}),
        ...(data.designationHi !== undefined
          ? { designationHi: data.designationHi.trim() }
          : {}),
        ...(data.designationGu !== undefined
          ? { designationGu: data.designationGu?.trim() || null }
          : {}),
        ...(data.state !== undefined ? { state: data.state } : {}),
        ...(data.district !== undefined
          ? { district: data.district.trim() }
          : {}),
        ...(data.phone !== undefined
          ? { phone: data.phone?.trim() || null }
          : {}),
        ...(data.image !== undefined
          ? { image: data.image?.trim() || null }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    invalidateCacheTags("leaders", "stats");

    await AuditService.log({
      action: "EXECUTIVE_MEMBER_UPDATED",
      targetType: "EXECUTIVE_MEMBER",
      targetId: id,
      adminId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  }

  static async deleteExecutiveMember(id: string, adminId: string) {
    const existing = await prisma.executiveMember.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Executive member record not found.", 404);
    }

    await prisma.executiveMember.delete({ where: { id } });
    invalidateCacheTags("leaders", "stats");

    await AuditService.log({
      action: "EXECUTIVE_MEMBER_DELETED",
      targetType: "EXECUTIVE_MEMBER",
      targetId: id,
      adminId,
      metadata: { deletedName: existing.name },
    });

    return { deleted: true, id };
  }
}
