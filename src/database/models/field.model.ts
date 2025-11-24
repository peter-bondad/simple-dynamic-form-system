// database/models/field.model.ts

import {
  createSelectSchema,
  createInsertSchema,
  createUpdateSchema,
} from "drizzle-arktype";
import { fields } from "@/database/app-schema"; // drizzle table
import { type } from "arktype";

// -----------------------------------------------------
// 2️⃣ Field Type Enum (Centralized field enum and type)
// -----------------------------------------------------
export const fieldTypeEnum = type.enumerated(
  // text-based
  "text",
  "textarea",
  "email",
  "phone",
  "number",
  "password",
  "url",

  // choice-based
  "select",
  "multiselect",
  "radio",
  "checkbox",
  "checkboxes",

  // date & time
  "date",
  "time",
  "datetime",

  // files
  "file",
  "files"
);

export type FieldType = typeof fieldTypeEnum.infer;

export const selectFieldModel = createSelectSchema(fields, {
  fieldType: fieldTypeEnum
});

export const insertFieldModel = createInsertSchema(fields, {
  fieldType: fieldTypeEnum
});

export const updateFieldModel = createUpdateSchema(fields);

export type SelectFieldType = typeof selectFieldModel.infer;
export type InsertFieldType = typeof insertFieldModel.infer;
export type UpdateFieldType = typeof updateFieldModel.infer;


// -----------------------------------------------------
// 3️⃣ Shared Types
// -----------------------------------------------------
export const defaultValue = type(
  "string | number | boolean | null | string[] | number[] | boolean[] | object.json"
);

const choiceOption = type({
  label: "string",
  value: "string | number",
});

// Config types
const textConfig = type({
  "minLength?": "number > 0",
  "maxLength": "number",
  "pattern?": "string",
});

const numberConfig = type({
  "min?": "number",
  "max?": "number",
  "step?": "number",
});

const dateTimeConfig = type({
  "min?": "string", // ISO date
  "max?": "string",
});

const fileConfig = type({
  "accept?": "string[]", // e.g. ["image/png", "application/pdf"]
  "maxSizeMB?": "number",
  multiple: "boolean?",
});

const choiceConfig = type({
  "searchable?": "boolean",
  "placeholder?": "string",
});

const checkboxConfig = type({
  labelPosition: type.enumerated("left", "right", "top", "bottom").optional(),
});

// -----------------------------------------------------
// 4️⃣ Discriminated Union by Field Type
// -----------------------------------------------------
export const fieldTypeDefinition =
  type({
      fieldType: type.enumerated("text", "textarea", "email", "phone", "password", "url"),
      options: "null",
      config: textConfig.optional(),
  })
  .or({
      fieldType: "number",
      options: "null",
      config: numberConfig.optional(),
  })
  .or({
      fieldType: type.enumerated("date", "time", "datetime"),
      options: "null",
      config: dateTimeConfig.optional(),
  })
  .or({
      fieldType: type.enumerated("select", "multiselect", "radio", "checkboxes"),
      options: choiceOption.array(),
      config: choiceConfig.optional(),
  })
  .or({
      fieldType: "'checkbox'",
      options: "null",
      config: checkboxConfig.optional(),
  })
  .or({
      fieldType: type.enumerated("file", "files"),
      options: "null",
      config: fileConfig.optional(),
  });

export type FieldDefinition = typeof fieldTypeDefinition.infer


// -----------------------------------------------------
// 5️⃣ Final DTOs
// -----------------------------------------------------
// This ArkType model is primarily for validation logic, the TS types
// are now derived by intersecting the base models with the union.
  export const selectFieldDTO = type({
    id: "string",
    formId: "string",
    name: "string",
    label: "string",
    required: "boolean",
    order: "number.integer > 0",
    defaultValue: defaultValue,
    createdAt: "Date",
  }).and(fieldTypeDefinition);

export type SelectFieldDTO = SelectFieldType & FieldDefinition;

export type InsertFieldDTO = Omit<
InsertFieldType,
  "id" | "formId" | "createdAt"
> & FieldDefinition;

export type UpdateFieldDTO = Partial<
  Omit<SelectFieldDTO, "id" | "formId" | "createdAt">
>;