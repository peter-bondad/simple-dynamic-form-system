import { DrizzleClient, db } from "../client";
import { desc, eq } from "drizzle-orm";
import { formVersions } from "../app-schema";
import { InsertFormVersionType, UpdateFormVersionType } from "../models/form-version.model";

export class FormVersionRepository {
  private dbClient: DrizzleClient;
  constructor(database?: DrizzleClient) {
    this.dbClient = database || db;
  }

  async createVersion(data: InsertFormVersionType) {
    const [insertedVersion] = await this.dbClient
      .insert(formVersions)
      .values(data)
      .returning();

    return insertedVersion;
  }

  async updateVersion(id: string, data: UpdateFormVersionType) {
    const [updatedVersion] = await this.dbClient
      .update(formVersions)
      .set(data)
      .where(eq(formVersions.id, id))
      .returning();

    return updatedVersion;
  }

  async getLatestByFormId(formId: string) {
    const latestVersion = await this.dbClient
      .select()
      .from(formVersions)
      .where(eq(formVersions.formId, formId))
      .orderBy(desc(formVersions.version))
      .limit(1);
  
    return latestVersion[0] ?? null;
  } 
}
