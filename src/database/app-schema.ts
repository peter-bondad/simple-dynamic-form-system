import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// -------------------- FORMS --------------------
export const forms = pgTable("forms", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  version: integer("version").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(), // handle updates manually
});

// -------------------- FORM VERSIONS --------------------
export const formVersions = pgTable("form_versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  formId: uuid("form_id")
    .notNull()
    .references(() => forms.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  fieldsSnapshot: jsonb("fields_snapshot").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// -------------------- FIELDS --------------------
export const fields = pgTable("fields", {
  id: uuid("id").defaultRandom().primaryKey(),
  formId: uuid("form_id")
    .notNull()
    .references(() => forms.id, { onDelete: "cascade" }),
  fieldType: text("field_type").notNull(), // renamed from 'type'
  label: text("label").notNull(),
  name: text("name").notNull(),
  required: boolean("required").default(false).notNull(),
  order: integer("order").default(0).notNull(),
  defaultValue: jsonb("default_value"),
  options: jsonb("options"), // instead of separate field_options table
  config: jsonb("config"),   // validations, conditionals, accept rules all stored here
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// -------------------- SUBMISSIONS --------------------
export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  formId: uuid("form_id")
    .notNull()
    .references(() => forms.id, { onDelete: "cascade" }), // now not null
  formVersionId: uuid("form_version_id")
    .notNull()
    .references(() => formVersions.id, { onDelete: "cascade" }),
  fieldsSnapshot: jsonb("fields_snapshot").notNull(),
  status: text("status").notNull().default("submitted"),
  values: jsonb("values").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// -------------------- RELATIONS --------------------
export const formsRelations = relations(forms, ({ many }) => ({
  fields: many(fields),
  versions: many(formVersions),
  submissions: many(submissions),
}));

export const formVersionsRelations = relations(
  formVersions,
  ({ one, many }) => ({
    form: one(forms, { fields: [formVersions.formId], references: [forms.id] }),
    submissions: many(submissions),
  })
);

export const fieldsRelations = relations(fields, ({ one }) => ({
  form: one(forms, { fields: [fields.formId], references: [forms.id] }),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  form: one(forms, { fields: [submissions.formId], references: [forms.id] }),
  formVersion: one(formVersions, {
    fields: [submissions.formVersionId],
    references: [formVersions.id],
  }),
}));
