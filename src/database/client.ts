import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as appSchema from "./app-schema";

import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

declare global {
  var db: PostgresJsDatabase<typeof appSchema> | undefined;
}

import * as dotenv from "dotenv";
dotenv.config();

function createDbClient() {
  const client = postgres(process.env.DATABASE_URL!);
  return drizzle(client, {
    schema: { ...appSchema },
  });
}

export const db = global.db || (global.db = createDbClient());

export type DrizzleClient = typeof db;

export type TransactionClient = Parameters<typeof db.transaction>[0]; // This infers the type of the transaction client
