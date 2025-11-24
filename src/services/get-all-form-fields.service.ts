import { SelectFieldDTO } from "@/database/models/field.model";
import { FieldRepository } from "@/database/repositories/field.repository";
import { FormRepository } from "@/database/repositories/form.repository";
import { BadRequest } from "@/error/http-error";

export async function getFormFieldsService(formId: string) {
    const formRepo = new FormRepository();
    const form = await formRepo.getById(formId);
    if (!form) {
        throw new BadRequest("Form not found.");
    }

    const fieldRepo = new FieldRepository();
    const fields = await fieldRepo.getAllFieldsByFormId(formId);

    return {
        success: true,
        data: fields as SelectFieldDTO[],
        message: "Fields retrieved successfully",
    };
}