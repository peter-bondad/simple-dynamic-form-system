import { DrizzleClient, db } from "../client";
import { forms } from "../app-schema";
import { InsertFormType } from "@/database/models/form.model";
import { eq } from "drizzle-orm";

export class FormRepository {
  private dbClient: DrizzleClient;
  constructor(database?: DrizzleClient) {
    this.dbClient = database || db;
  }

  async insert(data: InsertFormType) { 
      
    const { name, description, version } = data;

    const [insertedForm] = await this.dbClient
        .insert(forms)
        .values({ 
            name,
            description,
            version
        }) 
        .returning();

    return insertedForm;
}

async updateVersion(id: string, newVersion: number) {
  const [updatedForm] = await this.dbClient
    .update(forms)
    .set({ version: newVersion })
    .where(eq(forms.id, id))
    .returning();

  return updatedForm;
}

  async getById(id: string) {
    const form = await this.dbClient.query.forms.findFirst({
      where: eq(forms.id, id),
    });
    return form;
  }
}
