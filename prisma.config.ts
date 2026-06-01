import "dotenv/config";
import { defineConfig } from "prisma/config";

const databaseUrl =
  process.env.DATABASE_URL ?? process.env.MYSQL_URL ?? process.env.mysql_url;

if (!databaseUrl) {
  throw new Error("Set DATABASE_URL or MYSQL_URL before running Prisma.");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: databaseUrl,
  },
});
