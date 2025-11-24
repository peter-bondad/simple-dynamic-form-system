import { validateFieldValues } from "@/helper/validate-field-values";
import { FieldRepository } from "@/database/repositories/field.repository";
import { SubmissionRepository } from "@/database/repositories/submission.repository";
import { FormRepository } from "@/database/repositories/form.repository";
import { BadRequest } from "@/error/http-error";
import { DynamicFieldValue } from "@/constants/field-types";
import { FormVersionRepository } from "@/database/repositories/form-version.repository";

export async function submitFormService(formId: string, payload: Record<string, unknown>) {

    const formRepo = new FormRepository();
    const form = await formRepo.getById(formId); 
    if (!form) {
        throw new BadRequest("This form id doesn't exist");
    }

    const fieldRepo = new FieldRepository();
    const fieldDefinitions = await fieldRepo.getAllFieldsByFormId(formId);
    console.log("➡️ Field definitions:", JSON.stringify(fieldDefinitions, null, 2));
    const fieldsToValidate: DynamicFieldValue[] = fieldDefinitions
        .map(def => {
            const submittedValue = payload[def.name];
            return {
                ...def,
                value: submittedValue,
            } as DynamicFieldValue;
        });
    
    console.log("➡️ Fields to validate:", JSON.stringify(fieldsToValidate, null, 2));
    const validatedResult = validateFieldValues(fieldsToValidate);
    if (validatedResult !== true) {
        const validationErrors = Object.entries(validatedResult).flatMap(([field, messages]) =>
            messages.map(message => ({ field, message }))
        );
    
        throw new BadRequest("Validation failed", validationErrors);
    }

    const submissionRepo = new SubmissionRepository();
    const formVersionRepo = new FormVersionRepository()

    const latestVersion = await formVersionRepo.getLatestByFormId(formId)

    if (!latestVersion) throw new BadRequest("No form version found for this form")

    console.log("➡️ Payload:", JSON.stringify(payload, null, 2));

    const snapshot = fieldDefinitions.map(f => ({
        id: f.id,
        name: f.name,
        label: f.label,
        type: f.fieldType,
        required: f.required,
        options: f.options,
        config: f.config,
      }));

    const submission = await submissionRepo.insert(formId, latestVersion.id, payload, snapshot);
    
    return {
        success: true,
        data: submission,
        message: "Form submitted successfully"
    };
}