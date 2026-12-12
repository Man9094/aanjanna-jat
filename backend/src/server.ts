import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/database";

const server = app.listen(env.PORT, () => {
  console.log(
    `[Backend Server] Running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`
  );

  // Pre-warm Prisma/MongoDB Atlas connection pool asynchronously without blocking HTTP startup
  prisma
    .$connect()
    .then(() => prisma.admin.findFirst({ select: { id: true } }))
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
