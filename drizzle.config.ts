import { defineConfig } from "drizzle-kit";


export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/database/app-schema.ts"],
  out: "./src/database/drizzle",
  dbCredentials: {
    url: "postgres://user:password@localhost:5433/form_system_db",
  },
  verbose: true,
  strict: true,
});
