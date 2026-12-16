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

function normalizeNullableText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

const PUBLIC_ANNOUNCEMENT_SELECT = {
  id: true,
  slug: true,
  title: true,
  titleHi: true,
  titleGu: true,
  excerpt: true,
  excerptHi: true,
  content: true,
  contentHi: true,
  category: true,
  author: true,
  image: true,
  featured: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
} as const;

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
          select: PUBLIC_ANNOUNCEMENT_SELECT,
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
          select: PUBLIC_ANNOUNCEMENT_SELECT,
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
      titleHi?: string | null;
      titleGu?: string | null;
      slug?: string;
      excerpt?: string | null;
      excerptHi?: string | null;
      content: string;
      contentHi?: string | null;
      category?: string;
      author?: string;
      image?: string | null;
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
        titleHi: normalizeNullableText(data.titleHi),
        titleGu: normalizeNullableText(data.titleGu),
        excerpt: normalizeNullableText(data.excerpt) || defaultExcerpt,
        excerptHi: normalizeNullableText(data.excerptHi),
        content: trimmedContent,
        contentHi: normalizeNullableText(data.contentHi),
        category: data.category || "announcement",
        author: data.author?.trim() || "Anjana Jat Mahasabha",
        image: normalizeNullableText(data.image),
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
      titleHi?: string | null;
      titleGu?: string | null;
      slug?: string;
      excerpt?: string | null;
      excerptHi?: string | null;
      content: string;
      contentHi?: string | null;
      category: string;
      author: string;
      image?: string | null;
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
          ? { titleHi: normalizeNullableText(data.titleHi) }
          : {}),
        ...(data.titleGu !== undefined
          ? { titleGu: normalizeNullableText(data.titleGu) }
          : {}),
        ...(data.excerpt !== undefined
          ? { excerpt: normalizeNullableText(data.excerpt) }
          : {}),
        ...(data.excerptHi !== undefined
          ? { excerptHi: normalizeNullableText(data.excerptHi) }
          : {}),
        ...(data.content !== undefined ? { content: data.content.trim() } : {}),
        ...(data.contentHi !== undefined
          ? { contentHi: normalizeNullableText(data.contentHi) }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.author !== undefined ? { author: data.author.trim() } : {}),
        ...(data.image !== undefined
          ? { image: normalizeNullableText(data.image) }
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
