import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// If DATABASE_URL is absent, the whole app runs on seeded DEMO_DATA
// via the provider adapters — no DB connection is attempted at import time.
const connectionString = process.env.DATABASE_URL;

let _client: ReturnType<typeof postgres> | null = null;
let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function hasDatabase() {
  return Boolean(connectionString);
}

export function getDb() {
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set — running in DEMO_DATA mode, getDb() should not be called."
    );
  }
  if (!_db) {
    _client = postgres(connectionString, { max: 5 });
    _db = drizzle(_client, { schema });
  }
  return _db;
}

export * as schema from "./schema";
