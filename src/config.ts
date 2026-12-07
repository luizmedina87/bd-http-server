import type { MigrationConfig } from "drizzle-orm/migrator";
import { env } from "process";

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
  secret: string;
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

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

const api: APIConfig = {
  fileserverHits: 0,
  port: parseInt(envOrThrow("PORT")),
  platform: envOrThrow("PLATFORM"),
};

const db: DBConfig = {
  url: envOrThrow("DB_URL"),
  migrationConfig,
};

const jwt: JWTConfig = {
  secret: envOrThrow("JWT_SECRET"),
};

export const config: Config = {
  api,
  db,
  jwt,
};
