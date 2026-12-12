import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type {
  GalleryAlbumItem,
  GalleryImageItem,
} from "@/services/gallery.service";
import GalleryAdminClient from "./GalleryAdminClient";

export const metadata = {
  title: "Gallery Management | Admin",
};

export default async function AdminGalleryPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{
      images: GalleryImageItem[];
      albums: GalleryAlbumItem[];
    }>("/api/gallery/admin"),
  ]);

  return (
    <GalleryAdminClient
      initialImages={data?.images || []}
      initialAlbums={data?.albums || []}
      adminRole={admin.role}
    />
  );
}
