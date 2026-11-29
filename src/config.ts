import type { MigrationConfig } from "drizzle-orm/migrator";
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";

process.loadEnvFile();

function envOrThrow(key: string) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

type APIConfig = {
  fileserverHits: number;
  port: number;
};

type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};

type Config = {
  api: APIConfig;
  db: DBConfig;
};

const api: APIConfig = {
  fileserverHits: 0,
  port: parseInt(envOrThrow("PORT")),
};

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

const db: DBConfig = {
  url: envOrThrow("DB_URL"),
  migrationConfig,
};

export const config: Config = {
  api,
  db,
};

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);
