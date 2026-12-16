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

  /**
   * Public membership registration.
   * Forces status to PENDING. Mass assignment protected.
   * Prevents accidental duplicate submissions within 5 minutes.
   */
  static async registerMember(data: CreateMemberInput) {
    const contact = data.contact.trim();
    const name = data.name.trim();

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const existingRecent = await prisma.member.findFirst({
      where: {
        contact,
        name,
        createdAt: { gte: fiveMinutesAgo },
      },
    });

    if (existingRecent) {
      return {
        id: existingRecent.id,
        memberId: existingRecent.memberId,
        name: existingRecent.name,
        status: existingRecent.status,
        message: "Your application was already received and is pending review.",
      };
    }

    const memberId = await this.generateMemberId();

    const member = await prisma.member.create({
      data: {
        memberId,
        name,
        fatherOrSpouse: data.fatherOrSpouse?.trim() || null,
        gotra: data.gotra.trim(),
        designation: data.designation?.trim() || "सक्रिय सदस्य",
        village: data.village.trim(),
        district: data.district.trim(),
        state: data.state.trim(),
        occupation: data.occupation?.trim() || null,
        bloodGroup: data.bloodGroup?.trim() || null,
        contact,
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

  private static buildWhereFilter(query: {
    status?: string;
    gotra?: string;
    village?: string;
    district?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }) {
    const where: Record<string, unknown> = {};

    if (
      query.status &&
      ["PENDING", "APPROVED", "REJECTED"].includes(query.status)
    ) {
      where.status = query.status;
    }

    if (
      query.gotra &&
      query.gotra.trim().length > 0 &&
      query.gotra !== "ALL"
    ) {
      where.gotra = { equals: query.gotra.trim(), mode: "insensitive" };
    }

    if (query.village && query.village.trim().length > 0) {
      where.village = { contains: query.village.trim(), mode: "insensitive" };
    }

    if (query.district && query.district.trim().length > 0) {
      where.district = { contains: query.district.trim(), mode: "insensitive" };
    }

    if (query.startDate || query.endDate) {
      const createdAtFilter: { gte?: Date; lte?: Date } = {};
      if (query.startDate) {
        const start = new Date(query.startDate);
        if (!Number.isNaN(start.getTime())) {
          createdAtFilter.gte = start;
        }
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        if (!Number.isNaN(end.getTime())) {
          end.setHours(23, 59, 59, 999);
          createdAtFilter.lte = end;
        }
      }
      if (createdAtFilter.gte || createdAtFilter.lte) {
        where.createdAt = createdAtFilter;
      }
    }

    const searchKey = query.search?.trim() || "";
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

    return where;
  }

  static async listMembers(query: {
    status?: string;
    gotra?: string;
    village?: string;
    district?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 20));
    const skip = (page - 1) * limit;
    const cacheKey = `members:list:${JSON.stringify({
      s: query.status || "",
      g: query.gotra || "",
      v: query.village || "",
      d: query.district || "",
      sd: query.startDate || "",
      ed: query.endDate || "",
      q: (query.search || "").trim().toLowerCase(),
      p: page,
      l: limit,
    })}`;

    return cachedQuery(cacheKey, ["members"], CACHE_TTL.SHORT, async () => {
      const where = this.buildWhereFilter(query);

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
      adminNote?: string;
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
        ...(data.adminNote !== undefined
          ? { adminNote: data.adminNote?.trim() || null }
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

  static async updateStatus(
    id: string,
    reviewerId: string,
    status: "PENDING" | "APPROVED" | "REJECTED",
    reviewNote?: string,
    adminNote?: string
  ) {
    const member = await prisma.member.findUnique({ where: { id } });
    if (!member) {
      throw new AppError("Member not found.", 404);
    }

    const updated = await prisma.member.update({
      where: { id },
      data: {
        status,
        reviewedBy: reviewerId,
        reviewedAt: status === "PENDING" ? null : new Date(),
        reviewNote:
          reviewNote !== undefined
            ? reviewNote?.trim() || null
            : member.reviewNote,
        adminNote:
          adminNote !== undefined ? adminNote?.trim() || null : member.adminNote,
      },
    });

    invalidateCacheTags("members", "stats");

    await AuditService.log({
      action:
        status === "APPROVED"
          ? "MEMBER_APPROVED"
          : status === "REJECTED"
          ? "MEMBER_REJECTED"
          : "MEMBER_STATUS_CHANGED",
      targetType: "MEMBER",
      targetId: id,
      adminId: reviewerId,
      metadata: {
        memberId: updated.memberId,
        memberName: updated.name,
        previousStatus: member.status,
        newStatus: status,
        reviewNote,
        adminNote,
      },
    });

    return updated;
  }

  static async updateAdminNote(id: string, adminId: string, adminNote: string) {
    const member = await prisma.member.findUnique({ where: { id } });
    if (!member) {
      throw new AppError("Member not found.", 404);
    }

    const updated = await prisma.member.update({
      where: { id },
      data: {
        adminNote: adminNote.trim() || null,
      },
    });

    invalidateCacheTags("members");

    await AuditService.log({
      action: "MEMBER_NOTE_UPDATED",
      targetType: "MEMBER",
      targetId: id,
      adminId,
      metadata: {
        memberId: updated.memberId,
        memberName: updated.name,
      },
    });

    return updated;
  }

  private static sanitizeCsvField(
    val: string | number | null | undefined
  ): string {
    if (val === null || val === undefined) return '""';
    let str = String(val).trim();
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
  }

  static async exportMembersCsv(query: {
    status?: string;
    gotra?: string;
    village?: string;
    district?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<string> {
    const where = this.buildWhereFilter(query);

    const members = await prisma.member.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 5000,
    });

    const headers = [
      "Application ID",
      "Full Name",
      "Father / Spouse",
      "Gotra",
      "Village",
      "District",
      "State",
      "Designation",
      "Contact",
      "Status",
      "Submission Date",
      "Review Date",
      "Review Note",
      "Admin Note",
    ];

    const rows = members.map((m) => [
      this.sanitizeCsvField(m.memberId),
      this.sanitizeCsvField(m.name),
      this.sanitizeCsvField(m.fatherOrSpouse),
      this.sanitizeCsvField(m.gotra),
      this.sanitizeCsvField(m.village),
      this.sanitizeCsvField(m.district),
      this.sanitizeCsvField(m.state),
      this.sanitizeCsvField(m.designation),
      this.sanitizeCsvField(m.contact),
      this.sanitizeCsvField(m.status),
      this.sanitizeCsvField(m.createdAt.toISOString()),
      this.sanitizeCsvField(m.reviewedAt ? m.reviewedAt.toISOString() : null),
      this.sanitizeCsvField(m.reviewNote),
      this.sanitizeCsvField(m.adminNote),
    ]);

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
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
