import { createSelectSchema } from "drizzle-arktype";
import { submissions } from "../app-schema";
import { type } from "arktype";

export const selectSubmissionModel = createSelectSchema(submissions);
export type SelectSubmissionType = typeof selectSubmissionModel.infer;

export const submissionDTO = type({
  "[string]": "unknown",
});

export type SubmissionDTO = typeof submissionDTO.infer;

export const getSubmissionFilters = type({
  formId: "string",
  "status?": "string",
  "dateFrom?": "Date",
  "dateTo?": "Date",
  "page?": "number",
  "limit?": "number"
})

export type SubmissionFilters = typeof getSubmissionFilters.infer
