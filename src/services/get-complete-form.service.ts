import { SubmissionRepository } from "@/database/repositories/submission.repository";
import { BadRequest } from "@/error/http-error";

export async function getCompleteFormWithSubmissionService(formId: string, submissionId: string) {
  const repo = new SubmissionRepository();
  const formData = await repo.getSubmissionWithForm(submissionId, formId);

  if (!formData) {
    throw new BadRequest(`Submission "${submissionId}" not found for form "${formId}"`);
  }

  const fieldsSnapshot = formData.fieldsSnapshot as Array<{
    name: string;
    label: string;
    fieldType: string;
    [key: string]: any;
  }>;

  const values = formData.values as Record<string, unknown>;

  const mergedFields = fieldsSnapshot.map(field => ({
    ...field,
    value: values[field.name] ?? null
  }));

  return {
    formId: formData.formId,
    formName: formData.formName,
    submissionId: formData.submissionId,
    submittedAt: formData.createdAt,
    fields: mergedFields,
  };
}
