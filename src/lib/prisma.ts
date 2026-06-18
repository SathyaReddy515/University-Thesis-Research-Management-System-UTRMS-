import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

function getPrismaClient() {
  const urlString = process.env.DATABASE_URL;
  if (!urlString) {
    throw new Error("DATABASE_URL env variable is not set");
  }
  const url = new URL(urlString);
  const user = url.username;
  const password = decodeURIComponent(url.password);
  const host = url.hostname;
  const port = url.port ? parseInt(url.port) : 3306;
  const database = url.pathname.replace(/^\//, "");

  const adapter = new PrismaMariaDb({
    host,
    port,
    user,
    password,
    database,
  });

  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma || getPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
