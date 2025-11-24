// src/database/models/form.model.ts

import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-arktype";
import { forms } from "../app-schema";
import { type } from "arktype";

export const selectFormModel = createSelectSchema(forms);
export const insertFormModel = createInsertSchema(forms);
export const updateFormModel = createUpdateSchema(forms);

export type SelectFormType = typeof selectFormModel.infer;
export type InsertFormType = typeof insertFormModel.infer;
export type UpdateFormType = typeof updateFormModel.infer;

// --- REVISED CORE STRUCTURES ---
export const insertFormDTO = type({
  name: "string",
  "description?": "string > 1",
  version: "number > 0",
});

export type InsertFormDTO = typeof insertFormDTO.infer;
