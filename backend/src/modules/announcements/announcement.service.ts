import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

function buildSlugBase(title: string): string {
  const cleaned = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return cleaned || "notice";
}

export class AnnouncementService {
  private static async generateUniqueSlug(
    title: string,
    preferredSlug?: string
  ): Promise<string> {
    const base = preferredSlug ? buildSlugBase(preferredSlug) : buildSlugBase(title);
    const existing = await prisma.announcement.findUnique({
      where: { slug: base },
    });
    if (!existing) return base;
    return `${base}-${Date.now().toString(36).slice(-5)}`;
  }

  static async listPublished(category?: string) {
    return cachedQuery(
      `announcements:public:${category || "all"}`,
      ["announcements"],
      CACHE_TTL.LONG,
      () =>
        prisma.announcement.findMany({
          where: {
            isPublished: true,
            ...(category && category !== "all" ? { category } : {}),
          },
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
          take: 50,
        })
    );
  }

  static async getPublishedByIdOrSlug(idOrSlug: string) {
    const article = await cachedQuery(
      `announcements:detail:${idOrSlug}`,
      ["announcements"],
      CACHE_TTL.LONG,
      () =>
        prisma.announcement.findFirst({
          where: {
            isPublished: true,
            OR: [{ slug: idOrSlug }, { id: idOrSlug }],
          },
        })
    );

    if (!article) {
      throw new AppError("Announcement or news article not found.", 404);
    }

    return article;
  }

  static async listAll() {
    return cachedQuery("announcements:admin", ["announcements"], CACHE_TTL.LONG, () =>
      prisma.announcement.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      })
    );
  }

  static async create(
    data: {
      title: string;
      titleHi?: string;
      titleGu?: string;
      slug?: string;
      excerpt?: string;
      excerptHi?: string;
      content: string;
      contentHi?: string;
      category?: string;
      author?: string;
      image?: string;
      featured?: boolean;
      isPublished?: boolean;
    },
    adminId: string
  ) {
    const slug = await this.generateUniqueSlug(data.title, data.slug);
    const trimmedContent = data.content.trim();
    const defaultExcerpt =
      trimmedContent.length > 180
        ? `${trimmedContent.slice(0, 177)}...`
        : trimmedContent;

    const ann = await prisma.announcement.create({
      data: {
        slug,
        title: data.title.trim(),
        titleHi: data.titleHi?.trim() || null,
        titleGu: data.titleGu?.trim() || null,
        excerpt: data.excerpt?.trim() || defaultExcerpt,
        excerptHi: data.excerptHi?.trim() || null,
        content: trimmedContent,
        contentHi: data.contentHi?.trim() || null,
        category: data.category || "announcement",
        author: data.author?.trim() || "Anjana Jat Mahasabha",
        image: data.image?.trim() || null,
        featured: data.featured ?? false,
        isPublished: data.isPublished ?? false,
        createdBy: adminId,
      },
    });

    invalidateCacheTags("announcements", "stats");

    await AuditService.log({
      action: "ANNOUNCEMENT_CREATED",
      targetType: "ANNOUNCEMENT",
      targetId: ann.id,
      adminId,
      metadata: {
        title: ann.title,
        slug: ann.slug,
        category: ann.category,
        isPublished: ann.isPublished,
      },
    });

    return ann;
  }

  static async update(
    id: string,
    data: Partial<{
      title: string;
      titleHi?: string;
      titleGu?: string;
      slug?: string;
      excerpt?: string;
      excerptHi?: string;
      content: string;
      contentHi?: string;
      category: string;
      author: string;
      image?: string;
      featured: boolean;
      isPublished: boolean;
    }>,
    adminId: string
  ) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Announcement not found.", 404);
    }

    let nextSlug: string | undefined;
    if (data.slug && data.slug !== existing.slug) {
      nextSlug = await this.generateUniqueSlug(
        data.title || existing.title,
        data.slug
      );
    }

    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        ...(nextSlug ? { slug: nextSlug } : {}),
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.titleHi !== undefined
          ? { titleHi: data.titleHi.trim() || null }
          : {}),
        ...(data.titleGu !== undefined
          ? { titleGu: data.titleGu.trim() || null }
          : {}),
        ...(data.excerpt !== undefined
          ? { excerpt: data.excerpt.trim() || null }
          : {}),
        ...(data.excerptHi !== undefined
          ? { excerptHi: data.excerptHi.trim() || null }
          : {}),
        ...(data.content !== undefined ? { content: data.content.trim() } : {}),
        ...(data.contentHi !== undefined
          ? { contentHi: data.contentHi.trim() || null }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.author !== undefined ? { author: data.author.trim() } : {}),
        ...(data.image !== undefined
          ? { image: data.image?.trim() || null }
          : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.isPublished !== undefined
          ? { isPublished: data.isPublished }
          : {}),
      },
    });

    invalidateCacheTags("announcements", "stats");

    await AuditService.log({
      action: "ANNOUNCEMENT_UPDATED",
      targetType: "ANNOUNCEMENT",
      targetId: id,
      adminId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  }

  static async delete(id: string, adminId: string) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Announcement not found.", 404);
    }

    await prisma.announcement.delete({ where: { id } });
    invalidateCacheTags("announcements", "stats");

    await AuditService.log({
      action: "ANNOUNCEMENT_DELETED",
      targetType: "ANNOUNCEMENT",
      targetId: id,
      adminId,
      metadata: { deletedTitle: existing.title },
    });

    return { deleted: true, id };
  }
}
