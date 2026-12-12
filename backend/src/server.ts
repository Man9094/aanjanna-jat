import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/database";
import { AdminService } from "./modules/admin/admin.service";
import { GotraService } from "./modules/gotras/gotra.service";
import { DirectoryService } from "./modules/directory/directory.service";
import { EventService } from "./modules/events/event.service";
import { AnnouncementService } from "./modules/announcements/announcement.service";
import { GalleryService } from "./modules/gallery/gallery.service";
import { ScholarshipService } from "./modules/scholarships/scholarship.service";

const server = app.listen(env.PORT, () => {
  console.log(
    `[Backend Server] Running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`
  );

  // Pre-warm Prisma/MongoDB Atlas connection pool and hot caches asynchronously without blocking HTTP startup
  prisma
    .$connect()
    .then(async () => {
      await prisma.admin.findFirst({ select: { id: true } });
      await GotraService.getVerifiedGotras();
      await DirectoryService.getActiveVillages();
      await EventService.listPublished();
      await AnnouncementService.listPublished();
      await GalleryService.listPublic();
      await ScholarshipService.listActivePrograms();
      await AdminService.getDashboardStats();
    })
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[Database Warning] Unable to connect to MongoDB Atlas:", message);
      if (message.includes("InternalError") || message.includes("Server selection timeout")) {
        console.error(
          "[Database Hint] Confirm your MongoDB Atlas cluster is Active (not paused) and allow your current public IP (or 0.0.0.0/0 for dev) in Atlas -> Security -> Network Access."
        );
      }
    });
});

// Graceful shutdown
async function gracefulShutdown(signal: string) {
  console.log(`\nReceived ${signal}. Gracefully shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log("[Backend Server] Closed database connection and server stopped.");
    process.exit(0);
  });
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
