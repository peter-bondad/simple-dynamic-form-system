import { and, eq } from "drizzle-orm";

import { DrizzleClient, db } from "../client";
import { InsertFieldType } from "../models/field.model";
import { fields } from "../app-schema";

export class FieldRepository {
  private dbClient: DrizzleClient;
  constructor(database?: DrizzleClient) {
    this.dbClient = database || db;
  }


 async insert(data: InsertFieldType) {
  const field = await this.dbClient.insert(fields).values(data).returning()
  return field
 }

 async getByName(formId: string, name: string) {
  const fieldName = await this.dbClient.query.fields.findFirst({
    where: and(
      eq(fields.formId, formId),
      eq(fields.name, name)
    )
  })

  return fieldName
}

  async getById(id: string) {
    const field = await this.dbClient.query.fields.findFirst({
      where: eq(fields.id, id),
    });
    return field;
  }

  async getAllFieldsByFormId(formId: string) {
    const addedFields = await this.dbClient.select().from(fields).where(eq(fields.formId, formId))
    return addedFields
  }

}
