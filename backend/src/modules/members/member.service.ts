import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export interface CreateMemberInput {
  name: string;
  fatherOrSpouse?: string;
  gotra: string;
  designation?: string;
  village: string;
  district: string;
  state: string;
  occupation?: string;
  bloodGroup?: string;
  contact: string;
  photoUrl?: string;
}

export class MemberService {
  private static async generateMemberId(): Promise<string> {
    const year = new Date().getFullYear();
    for (let attempts = 0; attempts < 10; attempts++) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      const candidate = `AJM-${year}-${rand}`;
      const existing = await prisma.member.findUnique({
        where: { memberId: candidate },
      });
      if (!existing) return candidate;
    }
    return `AJM-${year}-${Date.now().toString().slice(-4)}`;
  }

  static async registerMember(data: CreateMemberInput) {
    const memberId = await this.generateMemberId();

    const member = await prisma.member.create({
      data: {
        memberId,
        name: data.name.trim(),
        fatherOrSpouse: data.fatherOrSpouse?.trim() || null,
        gotra: data.gotra.trim(),
        designation: data.designation?.trim() || "सक्रिय सदस्य",
        village: data.village.trim(),
        district: data.district.trim(),
        state: data.state.trim(),
        occupation: data.occupation?.trim() || null,
        bloodGroup: data.bloodGroup?.trim() || null,
        contact: data.contact.trim(),
        photoUrl: data.photoUrl?.trim() || null,
        status: "PENDING",
      },
    });

    invalidateCacheTags("members", "stats");

    return {
      id: member.id,
      memberId: member.memberId,
      name: member.name,
      status: member.status,
      message:
        "Application submitted successfully and is pending administrative review.",
    };
  }

  static async listMembers(query: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 20));
    const skip = (page - 1) * limit;
    const statusKey =
      query.status && ["PENDING", "APPROVED", "REJECTED"].includes(query.status)
        ? query.status
        : "";
    const searchKey = query.search?.trim() || "";
    const cacheKey = `members:list:${statusKey}:${searchKey.toLowerCase()}:${page}:${limit}`;

    return cachedQuery(cacheKey, ["members"], CACHE_TTL.SHORT, async () => {
      const where: Record<string, unknown> = {};

      if (statusKey) {
        where.status = statusKey;
      }

      if (searchKey.length > 0) {
        where.OR = [
          { name: { contains: searchKey, mode: "insensitive" } },
          { memberId: { contains: searchKey, mode: "insensitive" } },
          { gotra: { contains: searchKey, mode: "insensitive" } },
          { village: { contains: searchKey, mode: "insensitive" } },
          { district: { contains: searchKey, mode: "insensitive" } },
          { contact: { contains: searchKey } },
        ];
      }

      const [members, total] = await Promise.all([
        prisma.member.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.member.count({ where }),
      ]);

      return {
        members,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    });
  }

  static async getMemberById(id: string) {
    const member = await cachedQuery(
      `members:detail:${id}`,
      ["members"],
      CACHE_TTL.SHORT,
      () =>
        prisma.member.findUnique({
          where: { id },
        })
    );

    if (!member) {
      throw new AppError("Member record not found.", 404);
    }

    return member;
  }

  static async updateMember(
    id: string,
    data: Partial<CreateMemberInput> & {
      status?: "PENDING" | "APPROVED" | "REJECTED";
      reviewNote?: string;
    },
    adminId: string
  ) {
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Member record not found.", 404);
    }

    const updated = await prisma.member.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.fatherOrSpouse !== undefined
          ? { fatherOrSpouse: data.fatherOrSpouse?.trim() || null }
          : {}),
        ...(data.gotra !== undefined ? { gotra: data.gotra.trim() } : {}),
        ...(data.designation !== undefined
          ? { designation: data.designation?.trim() || "सक्रिय सदस्य" }
          : {}),
        ...(data.village !== undefined ? { village: data.village.trim() } : {}),
        ...(data.district !== undefined
          ? { district: data.district.trim() }
          : {}),
        ...(data.state !== undefined ? { state: data.state.trim() } : {}),
        ...(data.occupation !== undefined
          ? { occupation: data.occupation?.trim() || null }
          : {}),
        ...(data.bloodGroup !== undefined
          ? { bloodGroup: data.bloodGroup?.trim() || null }
          : {}),
        ...(data.contact !== undefined ? { contact: data.contact.trim() } : {}),
        ...(data.photoUrl !== undefined
          ? { photoUrl: data.photoUrl?.trim() || null }
          : {}),
        ...(data.status !== undefined
          ? {
              status: data.status,
              reviewedBy: adminId,
              reviewedAt: new Date(),
            }
          : {}),
        ...(data.reviewNote !== undefined
          ? { reviewNote: data.reviewNote?.trim() || null }
          : {}),
      },
    });

    invalidateCacheTags("members", "stats");

    await AuditService.log({
      action: "MEMBER_UPDATED",
      targetType: "MEMBER",
      targetId: id,
      adminId,
      metadata: {
        memberId: updated.memberId,
        changes: Object.keys(data),
      },
    });

    return updated;
  }

  static async deleteMember(id: string, adminId: string) {
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Member record not found.", 404);
    }

    await prisma.member.delete({ where: { id } });
    invalidateCacheTags("members", "stats");

    await AuditService.log({
      action: "MEMBER_DELETED",
      targetType: "MEMBER",
      targetId: id,
      adminId,
      metadata: {
        deletedMemberId: existing.memberId,
        deletedName: existing.name,
      },
    });

    return { deleted: true, id };
  }

  static async approveMember(id: string, reviewerId: string, note?: string) {
    const member = await prisma.member.findUnique({ where: { id } });

    if (!member) {
      throw new AppError("Member not found.", 404);
    }

    if (member.status !== "PENDING") {
      throw new AppError(
        `Cannot approve: member is already ${member.status}.`,
        409
      );
    }

    const updated = await prisma.member.update({
      where: { id },
      data: {
        status: "APPROVED",
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        reviewNote: note?.trim() || null,
      },
    });

    invalidateCacheTags("members", "stats");

    await AuditService.log({
      action: "MEMBER_APPROVED",
      targetType: "MEMBER",
      targetId: id,
      adminId: reviewerId,
      metadata: {
        memberId: updated.memberId,
        memberName: updated.name,
        note,
      },
    });

    return updated;
  }

  static async rejectMember(id: string, reviewerId: string, note?: string) {
    const member = await prisma.member.findUnique({ where: { id } });

    if (!member) {
      throw new AppError("Member not found.", 404);
    }

    if (member.status !== "PENDING") {
      throw new AppError(
        `Cannot reject: member is already ${member.status}.`,
        409
      );
    }

    const updated = await prisma.member.update({
      where: { id },
      data: {
        status: "REJECTED",
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        reviewNote: note?.trim() || null,
      },
    });

    invalidateCacheTags("members", "stats");

    await AuditService.log({
      action: "MEMBER_REJECTED",
      targetType: "MEMBER",
      targetId: id,
      adminId: reviewerId,
      metadata: {
        memberId: updated.memberId,
        memberName: updated.name,
        note,
      },
    });

    return updated;
  }

  static async verifyOfficialCard(memberId: string) {
    const member = await cachedQuery(
      `members:verify:${memberId}`,
      ["members"],
      CACHE_TTL.SHORT,
      () =>
        prisma.member.findUnique({
          where: { memberId },
          select: {
            memberId: true,
            name: true,
            fatherOrSpouse: true,
            gotra: true,
            designation: true,
            village: true,
            district: true,
            state: true,
            photoUrl: true,
            status: true,
            reviewedAt: true,
            createdAt: true,
          },
        })
    );

    if (!member || member.status !== "APPROVED") {
      throw new AppError("Invalid or unverified membership card.", 404);
    }

    return member;
  }
}
