import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-arktype";
import { formVersions } from "../app-schema";

export const selectFormVersionModel = createSelectSchema(formVersions);
export const insertFormVersionModel = createInsertSchema(formVersions);
export const updateFormVersionModel = createUpdateSchema(formVersions);

export type SelectFormVersionType = typeof selectFormVersionModel.infer;
export type InsertFormVersionType = typeof insertFormVersionModel.infer;
export type UpdateFormVersionType = typeof updateFormVersionModel.infer;
