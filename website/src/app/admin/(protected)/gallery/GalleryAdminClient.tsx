"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Images,
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
  FolderOpen,
} from "lucide-react";
import {
  GalleryService,
  type GalleryAlbumItem,
  type GalleryCategory,
  type GalleryImageItem,
} from "@/services/gallery.service";
import type { AdminRole } from "@/services/admin-session";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

interface GalleryAdminClientProps {
  initialImages: GalleryImageItem[];
  initialAlbums: GalleryAlbumItem[];
  adminRole: AdminRole;
}

export default function GalleryAdminClient({
  initialImages,
  initialAlbums,
  adminRole,
}: GalleryAdminClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"photos" | "albums">("photos");
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showAlbumModal, setShowAlbumModal] = useState(false);

  const [photoForm, setPhotoForm] = useState({
    title: "",
    titleHi: "",
    src: "",
    category: "events" as GalleryCategory,
  });
  const [albumForm, setAlbumForm] = useState({
    title: "",
    titleHi: "",
    cover: "",
    category: "events" as GalleryCategory,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canEdit =
    adminRole === "EDITOR" ||
    adminRole === "ADMIN" ||
    adminRole === "SUPER_ADMIN";
  const canDelete = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.title || !photoForm.src || loading) return;
    setLoading(true);
    setError(null);
    try {
      await GalleryService.createImage({
        title: photoForm.title.trim(),
        titleHi: photoForm.titleHi.trim() || undefined,
        alt: photoForm.title.trim(),
        src: photoForm.src.trim(),
        category: photoForm.category,
        isPublished: true,
      });
      setSuccessMsg("Photo added to gallery.");
      setShowPhotoModal(false);
      setPhotoForm({ title: "", titleHi: "", src: "", category: "events" });
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add photo.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumForm.title || !albumForm.cover || loading) return;
    setLoading(true);
    setError(null);
    try {
      await GalleryService.createAlbum({
        title: albumForm.title.trim(),
        titleHi: albumForm.titleHi.trim() || undefined,
        cover: albumForm.cover.trim(),
        category: albumForm.category,
        isPublished: true,
      });
      setSuccessMsg("Album created.");
      setShowAlbumModal(false);
      setAlbumForm({ title: "", titleHi: "", cover: "", category: "events" });
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create album.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!canDelete || loading) return;
    if (!confirm("Delete this photograph permanently?")) return;
    setLoading(true);
    try {
      await GalleryService.deleteImage(id);
      setSuccessMsg("Photo deleted.");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete photo.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    if (!canDelete || loading) return;
    if (!confirm("Delete this album permanently?")) return;
    setLoading(true);
    try {
      await GalleryService.deleteAlbum(id);
      setSuccessMsg("Album deleted.");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete album.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a1a]">
            Photo Gallery &amp; Albums
          </h1>
          <p className="mt-1 text-sm text-[#777]">
            Curate verified photographs and event albums for /gallery.
          </p>
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPhotoModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E1E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6B1515]"
            >
              <Plus size={16} /> Add Photo
            </button>
            <button
              type="button"
              onClick={() => setShowAlbumModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-4 py-2 text-sm font-semibold text-[#1a1a1a] hover:border-[#8B1E1E]"
            >
              <FolderOpen size={16} /> New Album
            </button>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-bold text-red-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex border-b border-[#E5DDD3]">
        <button
          type="button"
          onClick={() => setTab("photos")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold ${
            tab === "photos"
              ? "border-[#8B1E1E] text-[#8B1E1E]"
              : "border-transparent text-[#777]"
          }`}
        >
          <Images size={17} /> Photos ({initialImages.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("albums")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold ${
            tab === "albums"
              ? "border-[#8B1E1E] text-[#8B1E1E]"
              : "border-transparent text-[#777]"
          }`}
        >
          <FolderOpen size={17} /> Albums ({initialAlbums.length})
        </button>
      </div>

      {tab === "photos" ? (
        initialImages.length === 0 ? (
          <div className="rounded-xl border border-[#E5DDD3] bg-white">
            <AdminEmptyState
              icon={Images}
              title="No photographs uploaded yet"
              titleHi="कोई छायाचित्र अपलोड नहीं है"
              description="Click 'Add Photo' to publish an image URL to the gallery."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {initialImages.map((img) => (
              <div
                key={img.id}
                className="rounded-xl border border-[#E5DDD3] bg-white overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="aspect-[4/3] bg-[#FAF2E0] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1a1a1a] truncate">
                      {img.title}
                    </p>
                    <p className="text-xs text-[#888] capitalize">
                      {img.category}
                    </p>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(img.id)}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50 shrink-0"
                      title="Delete Photo"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : initialAlbums.length === 0 ? (
        <div className="rounded-xl border border-[#E5DDD3] bg-white">
          <AdminEmptyState
            icon={FolderOpen}
            title="No albums created yet"
            titleHi="कोई एल्बम नहीं बनाया गया है"
            description="Create albums to organize event and heritage collections."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {initialAlbums.map((alb) => (
            <div
              key={alb.id}
              className="rounded-xl border border-[#E5DDD3] bg-white overflow-hidden shadow-sm"
            >
              <div className="aspect-[16/10] bg-[#FAF2E0] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={alb.cover}
                  alt={alb.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm text-[#1a1a1a]">
                    {alb.title}
                  </p>
                  <p className="text-xs text-[#888] capitalize">
                    {alb.category} • {alb.count ?? 0} photos
                  </p>
                </div>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDeleteAlbum(alb.id)}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete Album"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Photo Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1a1a]">Add Gallery Photo</h3>
            <form onSubmit={handleAddPhoto} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Title (English) *"
                value={photoForm.title}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, title: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Title (Hindi)"
                value={photoForm.titleHi}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, titleHi: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Image URL (https://... or /images/...) *"
                value={photoForm.src}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, src: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <select
                value={photoForm.category}
                onChange={(e) =>
                  setPhotoForm({
                    ...photoForm,
                    category: e.target.value as GalleryCategory,
                  })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              >
                <option value="events">Events</option>
                <option value="heritage">Heritage</option>
                <option value="cultural">Cultural</option>
                <option value="sports">Sports</option>
                <option value="community">Community</option>
                <option value="historical">Historical</option>
              </select>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[#8B1E1E] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : (
                    "Publish Photo"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(false)}
                  className="rounded-lg border border-[#E5DDD3] px-4 py-2.5 text-sm font-semibold text-[#666]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Album Modal */}
      {showAlbumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1a1a]">Create Album</h3>
            <form onSubmit={handleAddAlbum} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Album Title (English) *"
                value={albumForm.title}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, title: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Album Title (Hindi)"
                value={albumForm.titleHi}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, titleHi: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Cover Image URL *"
                value={albumForm.cover}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, cover: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <select
                value={albumForm.category}
                onChange={(e) =>
                  setAlbumForm({
                    ...albumForm,
                    category: e.target.value as GalleryCategory,
                  })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              >
                <option value="events">Events</option>
                <option value="heritage">Heritage</option>
                <option value="cultural">Cultural</option>
                <option value="sports">Sports</option>
                <option value="community">Community</option>
                <option value="historical">Historical</option>
              </select>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[#8B1E1E] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : (
                    "Create Album"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAlbumModal(false)}
                  className="rounded-lg border border-[#E5DDD3] px-4 py-2.5 text-sm font-semibold text-[#666]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
