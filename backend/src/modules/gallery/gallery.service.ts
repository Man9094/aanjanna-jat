import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

export class GalleryService {
  static async listPublic(category?: string) {
    return cachedQuery(
      `gallery:public:${category || "all"}`,
      ["gallery"],
      CACHE_TTL.LONG,
      async () => {
        const categoryFilter =
          category && category !== "all" ? { category } : {};

        const [images, albums, allPublishedImages] = await Promise.all([
          prisma.galleryImage.findMany({
            where: { isPublished: true, ...categoryFilter },
            orderBy: { createdAt: "desc" },
          }),
          prisma.galleryAlbum.findMany({
            where: { isPublished: true, ...categoryFilter },
            orderBy: { createdAt: "desc" },
          }),
          prisma.galleryImage.findMany({
            where: { isPublished: true },
            select: { albumId: true },
          }),
        ]);

        const albumCounts = new Map<string, number>();
        for (const img of allPublishedImages) {
          if (img.albumId) {
            albumCounts.set(img.albumId, (albumCounts.get(img.albumId) || 0) + 1);
          }
        }

        const enrichedAlbums = albums.map((album) => ({
          ...album,
          count: albumCounts.get(album.id) || 0,
        }));

        return {
          images,
          albums: enrichedAlbums,
          imageCount: images.length,
          albumCount: enrichedAlbums.length,
        };
      }
    );
  }

  static async adminListAll() {
    return cachedQuery("gallery:admin", ["gallery"], CACHE_TTL.LONG, async () => {
      const [images, albums] = await Promise.all([
        prisma.galleryImage.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.galleryAlbum.findMany({ orderBy: { createdAt: "desc" } }),
      ]);

      return { images, albums };
    });
  }

  static async createAlbum(data: any, adminId: string) {
    const album = await prisma.galleryAlbum.create({
      data: {
        title: data.title.trim(),
        titleHi: data.titleHi?.trim() || null,
        titleGu: data.titleGu?.trim() || null,
        cover: data.cover.trim(),
        category: data.category || "events",
        date: data.date?.trim() || null,
        isPublished: data.isPublished ?? true,
      },
    });

    invalidateCacheTags("gallery", "stats");

    await AuditService.log({
      action: "GALLERY_ALBUM_CREATED",
      targetType: "GALLERY_ALBUM",
      targetId: album.id,
      adminId,
      metadata: { title: album.title, category: album.category },
    });

    return album;
  }

  static async updateAlbum(id: string, data: any, adminId: string) {
    const existing = await prisma.galleryAlbum.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Gallery album not found.", 404);
    }

    const updated = await prisma.galleryAlbum.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.titleHi !== undefined
          ? { titleHi: data.titleHi?.trim() || null }
          : {}),
        ...(data.titleGu !== undefined
          ? { titleGu: data.titleGu?.trim() || null }
          : {}),
        ...(data.cover !== undefined ? { cover: data.cover.trim() } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.date !== undefined ? { date: data.date?.trim() || null } : {}),
        ...(data.isPublished !== undefined
          ? { isPublished: data.isPublished }
          : {}),
      },
    });

    invalidateCacheTags("gallery", "stats");

    await AuditService.log({
      action: "GALLERY_ALBUM_UPDATED",
      targetType: "GALLERY_ALBUM",
      targetId: id,
      adminId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  }

  static async deleteAlbum(id: string, adminId: string) {
    const existing = await prisma.galleryAlbum.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Gallery album not found.", 404);
    }

    await prisma.galleryAlbum.delete({ where: { id } });
    invalidateCacheTags("gallery", "stats");

    await AuditService.log({
      action: "GALLERY_ALBUM_DELETED",
      targetType: "GALLERY_ALBUM",
      targetId: id,
      adminId,
      metadata: { deletedTitle: existing.title },
    });

    return { deleted: true, id };
  }

  static async createImage(data: any, adminId: string) {
    const image = await prisma.galleryImage.create({
      data: {
        albumId: data.albumId || null,
        src: data.src.trim(),
        alt: data.alt.trim(),
        title: data.title.trim(),
        titleHi: data.titleHi?.trim() || null,
        category: data.category || "events",
        date: data.date?.trim() || null,
        width: data.width ?? 1200,
        height: data.height ?? 900,
        isPublished: data.isPublished ?? true,
      },
    });

    invalidateCacheTags("gallery", "stats");

    await AuditService.log({
      action: "GALLERY_IMAGE_CREATED",
      targetType: "GALLERY_IMAGE",
      targetId: image.id,
      adminId,
      metadata: { title: image.title, category: image.category },
    });

    return image;
  }

  static async updateImage(id: string, data: any, adminId: string) {
    const existing = await prisma.galleryImage.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Gallery image not found.", 404);
    }

    const updated = await prisma.galleryImage.update({
      where: { id },
      data: {
        ...(data.albumId !== undefined
          ? { albumId: data.albumId || null }
          : {}),
        ...(data.src !== undefined ? { src: data.src.trim() } : {}),
        ...(data.alt !== undefined ? { alt: data.alt.trim() } : {}),
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.titleHi !== undefined
          ? { titleHi: data.titleHi?.trim() || null }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.date !== undefined ? { date: data.date?.trim() || null } : {}),
        ...(data.width !== undefined ? { width: data.width } : {}),
        ...(data.height !== undefined ? { height: data.height } : {}),
        ...(data.isPublished !== undefined
          ? { isPublished: data.isPublished }
          : {}),
      },
    });

    invalidateCacheTags("gallery", "stats");

    await AuditService.log({
      action: "GALLERY_IMAGE_UPDATED",
      targetType: "GALLERY_IMAGE",
      targetId: id,
      adminId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  }

  static async deleteImage(id: string, adminId: string) {
    const existing = await prisma.galleryImage.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Gallery image not found.", 404);
    }

    await prisma.galleryImage.delete({ where: { id } });
    invalidateCacheTags("gallery", "stats");

    await AuditService.log({
      action: "GALLERY_IMAGE_DELETED",
      targetType: "GALLERY_IMAGE",
      targetId: id,
      adminId,
      metadata: { deletedTitle: existing.title },
    });

    return { deleted: true, id };
  }
}
