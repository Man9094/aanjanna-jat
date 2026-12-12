import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export class ScholarshipService {
  private static async generateApplicationNo(): Promise<string> {
    const year = new Date().getFullYear();
    for (let i = 0; i < 10; i++) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      const candidate = `AJS-${year}-${rand}`;
      const exists = await prisma.scholarshipApplication.findUnique({
        where: { applicationNo: candidate },
      });
      if (!exists) return candidate;
    }
    return `AJS-${year}-${Date.now().toString().slice(-4)}`;
  }

  static async listActivePrograms() {
    return cachedQuery("scholarships:programs:public", ["scholarships"], CACHE_TTL.LONG, () =>
      prisma.scholarshipProgram.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      })
    );
  }

  static async adminListPrograms() {
    return cachedQuery("scholarships:programs:admin", ["scholarships"], CACHE_TTL.LONG, () =>
      prisma.scholarshipProgram.findMany({
        orderBy: { createdAt: "asc" },
      })
    );
  }

  static async createProgram(data: any, adminId: string) {
    const baseSlug = (
      data.slug ||
      data.titleEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    ).slice(0, 80);

    const existing = await prisma.scholarshipProgram.findUnique({
      where: { slug: baseSlug },
    });
    const slug = existing
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const program = await prisma.scholarshipProgram.create({
      data: {
        slug,
        titleEn: data.titleEn.trim(),
        titleHi: data.titleHi.trim(),
        titleGu: data.titleGu?.trim() || null,
        amount: data.amount.trim(),
        eligibilityEn: data.eligibilityEn.trim(),
        eligibilityHi: data.eligibilityHi.trim(),
        eligibilityGu: data.eligibilityGu?.trim() || null,
        deadline: data.deadline.trim(),
        academicYear: data.academicYear || "2026-27",
        isActive: data.isActive ?? true,
      },
    });

    invalidateCacheTags("scholarships", "stats");

    await AuditService.log({
      action: "SCHOLARSHIP_PROGRAM_CREATED",
      targetType: "SCHOLARSHIP_PROGRAM",
      targetId: program.id,
      adminId,
      metadata: { titleEn: program.titleEn, amount: program.amount },
    });

    return program;
  }

  static async updateProgram(id: string, data: any, adminId: string) {
    const existing = await prisma.scholarshipProgram.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new AppError("Scholarship program not found.", 404);
    }

    const updated = await prisma.scholarshipProgram.update({
      where: { id },
      data: {
        ...(data.titleEn !== undefined ? { titleEn: data.titleEn.trim() } : {}),
        ...(data.titleHi !== undefined ? { titleHi: data.titleHi.trim() } : {}),
        ...(data.titleGu !== undefined
          ? { titleGu: data.titleGu?.trim() || null }
          : {}),
        ...(data.amount !== undefined ? { amount: data.amount.trim() } : {}),
        ...(data.eligibilityEn !== undefined
          ? { eligibilityEn: data.eligibilityEn.trim() }
          : {}),
        ...(data.eligibilityHi !== undefined
          ? { eligibilityHi: data.eligibilityHi.trim() }
          : {}),
        ...(data.eligibilityGu !== undefined
          ? { eligibilityGu: data.eligibilityGu?.trim() || null }
          : {}),
        ...(data.deadline !== undefined
          ? { deadline: data.deadline.trim() }
          : {}),
        ...(data.academicYear !== undefined
          ? { academicYear: data.academicYear }
          : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    invalidateCacheTags("scholarships", "stats");

    await AuditService.log({
      action: "SCHOLARSHIP_PROGRAM_UPDATED",
      targetType: "SCHOLARSHIP_PROGRAM",
      targetId: id,
      adminId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  }

  static async deleteProgram(id: string, adminId: string) {
    const existing = await prisma.scholarshipProgram.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new AppError("Scholarship program not found.", 404);
    }

    await prisma.scholarshipProgram.delete({ where: { id } });
    invalidateCacheTags("scholarships", "stats");

    await AuditService.log({
      action: "SCHOLARSHIP_PROGRAM_DELETED",
      targetType: "SCHOLARSHIP_PROGRAM",
      targetId: id,
      adminId,
      metadata: { deletedTitle: existing.titleEn },
    });

    return { deleted: true, id };
  }

  static async submitApplication(data: any) {
    const applicationNo = await this.generateApplicationNo();

    const application = await prisma.scholarshipApplication.create({
      data: {
        applicationNo,
        programId: data.programId || null,
        programTitle: data.programTitle.trim(),
        studentName: data.studentName.trim(),
        fatherOrSpouse: data.fatherOrSpouse.trim(),
        gotra: data.gotra.trim(),
        contact: data.contact.trim(),
        email: data.email?.trim() || null,
        village: data.village.trim(),
        district: data.district.trim(),
        state: data.state.trim(),
        institution: data.institution.trim(),
        courseOrClass: data.courseOrClass.trim(),
        percentage: data.percentage,
        familyIncome: data.familyIncome?.trim() || null,
        documentUrl: data.documentUrl?.trim() || null,
        statement: data.statement?.trim() || null,
        status: "PENDING",
      },
    });

    invalidateCacheTags("scholarships", "stats");

    return {
      id: application.id,
      applicationNo: application.applicationNo,
      studentName: application.studentName,
      programTitle: application.programTitle,
      status: application.status,
    };
  }

  static async adminListApplications(options: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, Math.min(100, options.limit || 25));
    const skip = (page - 1) * limit;
    const statusKey =
      options.status && ["PENDING", "APPROVED", "REJECTED"].includes(options.status)
        ? options.status
        : "";
    const searchKey = options.search?.trim() || "";
    const cacheKey = `scholarships:apps:${statusKey}:${searchKey.toLowerCase()}:${page}:${limit}`;

    return cachedQuery(cacheKey, ["scholarships"], CACHE_TTL.SHORT, async () => {
      const where: Record<string, unknown> = {};
      if (statusKey) {
        where.status = statusKey;
      }

      if (searchKey) {
        where.OR = [
          { studentName: { contains: searchKey, mode: "insensitive" } },
          { applicationNo: { contains: searchKey, mode: "insensitive" } },
          { gotra: { contains: searchKey, mode: "insensitive" } },
          { village: { contains: searchKey, mode: "insensitive" } },
          { institution: { contains: searchKey, mode: "insensitive" } },
          { contact: { contains: searchKey } },
        ];
      }

      const [applications, total] = await Promise.all([
        prisma.scholarshipApplication.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.scholarshipApplication.count({ where }),
      ]);

      return {
        applications,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    });
  }

  static async reviewApplication(
    id: string,
    status: "APPROVED" | "REJECTED",
    adminId: string,
    note?: string
  ) {
    const existing = await prisma.scholarshipApplication.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new AppError("Scholarship application not found.", 404);
    }

    if (existing.status !== "PENDING") {
      throw new AppError(
        `Application is already ${existing.status}.`,
        409
      );
    }

    const updated = await prisma.scholarshipApplication.update({
      where: { id },
      data: {
        status,
        reviewNote: note?.trim() || null,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
    });

    invalidateCacheTags("scholarships", "stats");

    await AuditService.log({
      action: `SCHOLARSHIP_APPLICATION_${status}`,
      targetType: "SCHOLARSHIP_APPLICATION",
      targetId: id,
      adminId,
      metadata: {
        applicationNo: updated.applicationNo,
        studentName: updated.studentName,
        note,
      },
    });

    return updated;
  }
}
