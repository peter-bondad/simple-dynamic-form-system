import { forms, formVersions, submissions } from "../app-schema";
import { DrizzleClient, db } from "../client";
import {and, eq, gte, lte, sql} from "drizzle-orm"
import { SubmissionFilters } from "../models/submission.model";
export class SubmissionRepository {
  private dbClient: DrizzleClient;
  constructor(database?: DrizzleClient) {
    this.dbClient = database || db;
  }

  async insert(
    formId: string,
    formVersionId: string,
    submission: Record<string, unknown>,
    fieldsSnapshot: Record<string, unknown>[] = []
  ) {
    const [insertSubmission] = await this.dbClient
      .insert(submissions)
      .values({
        formId: formId,
        formVersionId: formVersionId,
        values: JSON.parse(JSON.stringify(submission)),
        fieldsSnapshot: JSON.parse(JSON.stringify(fieldsSnapshot)),
      })
      .returning();

    return insertSubmission;
  }

  async getSubmissionWithForm(submissionId: string, formId: string) {
    const [row] = await db
      .select({
        submissionId: submissions.id,
        values: submissions.values,
        createdAt: submissions.createdAt,
        formId: forms.id,
        formName: forms.name,
        fieldsSnapshot: submissions.fieldsSnapshot,
      })
      .from(submissions)
      .innerJoin(formVersions, eq(submissions.formVersionId, formVersions.id))
      .innerJoin(forms, eq(submissions.formId, forms.id))
      .where(eq(submissions.id, submissionId));

    if (!row) return null;
    if (row.formId !== formId) return null;

    return row;
  }

  async getSubmissionList(filters: SubmissionFilters) {
    const { formId, status, dateFrom, dateTo, page = 1, limit = 10 } = filters;
  
    const whereClauses = [eq(submissions.formId, formId)];
    if (status) whereClauses.push(eq(submissions.status, status));
    if (dateFrom) whereClauses.push(gte(submissions.createdAt, dateFrom));
    if (dateTo) whereClauses.push(lte(submissions.createdAt, dateTo));

  
    const offset = (page - 1) * limit;
  
    const data = await this.dbClient
      .select()
      .from(submissions)
      .where(and(...whereClauses))
      .orderBy(submissions.createdAt)
      .limit(limit)
      .offset(offset);
  
    const [{ count }] = await this.dbClient
    .select({ count: sql<number>`count(*)` })
    .from(submissions)
    .where(and(...whereClauses));
  
    return {
      data,
      meta: {
        total: Number(count),
        page,
        limit,
        totalPages: Math.ceil(Number(count) / limit),
      },
    };
  }
}
