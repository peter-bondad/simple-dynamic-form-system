import { factory } from "@/lib/factory";
import { validator } from "@/lib/validator";
import { getCompleteFormWithSubmissionService } from "@/services/get-complete-form.service";
import { type } from "arktype";

const paramSchema = type({ submissionId: "string", formId: "string" });

export const getCompleteFormWithSubmission = factory.create(
  validator("param", paramSchema),
  async (c) => {
    const { submissionId, formId } = c.req.valid("param");

    const result = await getCompleteFormWithSubmissionService(formId, submissionId);

    return c.json(result, 200);
  }
);
