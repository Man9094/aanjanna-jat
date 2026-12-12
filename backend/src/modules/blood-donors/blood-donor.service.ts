import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export class BloodDonorService {
  static async registerDonor(data: {
    name: string;
    phone: string;
    email?: string;
    bloodGroup: string;
    village?: string;
    city: string;
    district?: string;
    state?: string;
    gotra?: string;
  }) {
    const donor = await prisma.bloodDonor.create({
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        bloodGroup: data.bloodGroup,
        village: data.village?.trim() || null,
        city: data.city.trim(),
        district: data.district?.trim() || data.city.trim(),
        state: data.state?.trim() || "Rajasthan",
        gotra: data.gotra?.trim() || null,
        isAvailable: true,
        status: "PENDING",
      },
    });

    invalidateCacheTags("blood-donors", "stats");

    return {
      id: donor.id,
      name: donor.name,
      bloodGroup: donor.bloodGroup,
      status: donor.status,
    };
  }

  static async searchPublicDonors(filters: {
    bloodGroup?: string;
    location?: string;
  }) {
    const bg = filters.bloodGroup?.trim().toUpperCase() || "";
    const loc = filters.location?.trim() || "";
    const cacheKey = `blood-donors:public:${bg}:${loc.toLowerCase()}`;

    return cachedQuery(cacheKey, ["blood-donors"], CACHE_TTL.LONG, async () => {
      const where: Record<string, unknown> = {
        status: "APPROVED",
        isAvailable: true,
      };

      if (bg) {
        where.bloodGroup = bg;
      }

      if (loc.length > 0) {
        where.OR = [
          { city: { contains: loc, mode: "insensitive" } },
          { district: { contains: loc, mode: "insensitive" } },
          { village: { contains: loc, mode: "insensitive" } },
          { state: { contains: loc, mode: "insensitive" } },
        ];
      }

      const [donors, allApproved] = await Promise.all([
        prisma.bloodDonor.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: 100,
          select: {
            id: true,
            name: true,
            bloodGroup: true,
            village: true,
            city: true,
            district: true,
            state: true,
            phone: true,
            isAvailable: true,
          },
        }),
        prisma.bloodDonor.findMany({
          where: { status: "APPROVED" },
          select: { isAvailable: true, district: true, city: true },
        }),
      ]);

      const uniqueDistricts = new Set(
        allApproved
          .map((d) => (d.district || d.city || "").toLowerCase().trim())
          .filter(Boolean)
      );

      return {
        donors,
        count: donors.length,
        stats: {
          totalApprovedDonors: allApproved.length,
          activeDonors: allApproved.filter((d) => d.isAvailable).length,
          districtsCovered: uniqueDistricts.size,
        },
      };
    });
  }

  static async adminList(options: {
    status?: string;
    bloodGroup?: string;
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
    const bgKey = options.bloodGroup || "";
    const searchKey = options.search?.trim() || "";
    const cacheKey = `blood-donors:admin:${statusKey}:${bgKey}:${searchKey.toLowerCase()}:${page}:${limit}`;

    return cachedQuery(cacheKey, ["blood-donors"], CACHE_TTL.SHORT, async () => {
      const where: Record<string, unknown> = {};
      if (statusKey) {
        where.status = statusKey;
      }
      if (bgKey) {
        where.bloodGroup = bgKey;
      }
      if (searchKey) {
        where.OR = [
          { name: { contains: searchKey, mode: "insensitive" } },
          { phone: { contains: searchKey } },
          { city: { contains: searchKey, mode: "insensitive" } },
          { district: { contains: searchKey, mode: "insensitive" } },
          { village: { contains: searchKey, mode: "insensitive" } },
        ];
      }

      const [donors, total] = await Promise.all([
        prisma.bloodDonor.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.bloodDonor.count({ where }),
      ]);

      return {
        donors,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    });
  }

  static async reviewDonor(
    id: string,
    data: { status: "APPROVED" | "REJECTED"; isAvailable?: boolean },
    adminId: string
  ) {
    const existing = await prisma.bloodDonor.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Blood donor record not found.", 404);
    }

    const updated = await prisma.bloodDonor.update({
      where: { id },
      data: {
        status: data.status,
        ...(data.isAvailable !== undefined
          ? { isAvailable: data.isAvailable }
          : {}),
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
    });

    invalidateCacheTags("blood-donors", "stats");

    await AuditService.log({
      action: `BLOOD_DONOR_${data.status}`,
      targetType: "BLOOD_DONOR",
      targetId: id,
      adminId,
      metadata: { name: updated.name, bloodGroup: updated.bloodGroup },
    });

    return updated;
  }

  static async deleteDonor(id: string, adminId: string) {
    const existing = await prisma.bloodDonor.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Blood donor record not found.", 404);
    }

    await prisma.bloodDonor.delete({ where: { id } });
    invalidateCacheTags("blood-donors", "stats");

    await AuditService.log({
      action: "BLOOD_DONOR_DELETED",
      targetType: "BLOOD_DONOR",
      targetId: id,
      adminId,
      metadata: { deletedName: existing.name, bloodGroup: existing.bloodGroup },
    });

    return { deleted: true, id };
  }
}
