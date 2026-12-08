import type { MigrationConfig } from "drizzle-orm/migrator";
import { env } from "process";
import { chirps } from "./db/schema.js";

type APIConfig = {
  fileserverHits: number;
  port: number;
  platform: string;
};

type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};

type JWTConfig = {
  defaultDuration: number;
  refreshDuration: number;
  secret: string;
  issuer: string;
};

type Config = {
  api: APIConfig;
  db: DBConfig;
  jwt: JWTConfig;
};

process.loadEnvFile();

function envOrThrow(key: string) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: Config = {
  api: {
    fileserverHits: 0,
    port: parseInt(envOrThrow("PORT")),
    platform: envOrThrow("PLATFORM"),
  },
  db: {
    url: envOrThrow("DB_URL"),
    migrationConfig: {
      migrationsFolder: "./src/db/migrations",
    },
  },
  jwt: {
    defaultDuration: 60 * 60, // 1h in seconds
    refreshDuration: 60 * 24 * 60 * 60 * 1000, // 60 days in milliseconds
    secret: envOrThrow("JWT_SECRET"),
    issuer: "chirpy",
  },
};
