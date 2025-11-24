import { BadRequest } from "@/error/http-error";
import { FormRepository } from "@/database/repositories/form.repository";
import { SubmissionRepository } from "@/database/repositories/submission.repository";
import { type } from "arktype";
import { isAfter, parseISO } from "date-fns";

export const submissionFiltersSchema = type({
  status: "string|undefined",
  dateFrom: "string|Date|undefined",
  dateTo: "string|Date|undefined",
  page: "number|undefined",
  limit: "number|undefined",
});

export type SubmissionFilters = typeof submissionFiltersSchema.infer;

export async function getAllSubmissionsService(
  formId: string,
  filters: SubmissionFilters
) {
  const formRepo = new FormRepository();
  const submissionRepo = new SubmissionRepository();

  // ✅ 1. Check if form exists
  const form = await formRepo.getById(formId);
  if (!form) {
    throw new BadRequest("This form ID doesn't exist");
  }

  // ✅ 2. Date parsing and logical validation
  let dateFrom: Date | undefined;
  let dateTo: Date | undefined;

  if (filters.dateFrom) {
    dateFrom =
      typeof filters.dateFrom === "string"
        ? parseISO(filters.dateFrom)
        : filters.dateFrom;
  }

  if (filters.dateTo) {
    dateTo =
      typeof filters.dateTo === "string"
        ? parseISO(filters.dateTo)
        : filters.dateTo;
  }

  if (dateFrom && dateTo && isAfter(dateFrom, dateTo)) {
    throw new BadRequest("`dateFrom` must be earlier than `dateTo`");
  }

  // ✅ 3. Pagination checks
  if (filters.page && filters.page < 1) {
    throw new BadRequest("`page` must be 1 or greater");
  }

  if (filters.limit && (filters.limit < 1 || filters.limit > 100)) {
    throw new BadRequest("`limit` must be between 1 and 100");
  }

  // ✅ 4. Repo call
  const result = await submissionRepo.getSubmissionList({
    ...filters,
    dateFrom,
    dateTo,
    formId, // enforce from param
  });

  return {
    success: true,
    message: "Submissions fetched successfully",
    data: result.data,
    meta: result.meta,
  };
}
