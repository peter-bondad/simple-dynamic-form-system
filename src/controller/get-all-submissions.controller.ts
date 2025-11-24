import { factory } from "@/lib/factory";
import { validator } from "@/lib/validator";
import { type } from "arktype";
import { getAllSubmissionsService, submissionFiltersSchema } from "@/services/get-all-submissions.service";

const paramSchema = type({
  formId: "string",
});

export const getAllSubmissionsController = factory.create(
  validator("param", paramSchema),
  validator("query", submissionFiltersSchema),
  async (c) => {
    const { formId } = c.req.valid("param");
    const filters = c.req.valid("query");

    const result = await getAllSubmissionsService(formId, filters);
    return c.json(result);
  }
);
