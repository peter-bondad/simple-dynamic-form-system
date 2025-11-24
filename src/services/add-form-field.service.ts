import { InsertFieldDTO } from "@/database/models/field.model";
import { FieldRepository } from "@/database/repositories/field.repository";
import { FormRepository } from "@/database/repositories/form.repository";
import { BadRequest } from "@/error/http-error";

export async function addFormFieldService(
  formId: string,
  payload: InsertFieldDTO
) {
  const formRepo = new FormRepository();
  const form = await formRepo.getById(formId);
  if (!form) throw new BadRequest("Form not found");

  console.log("➡️ Received field payload:", JSON.stringify(payload, null, 2));


  const fieldRepo = new FieldRepository();
  const existingFieldName = await fieldRepo.getByName(formId, payload.name)
  if (existingFieldName) throw new BadRequest("Field name already exist. Please choose another name for this field.")


    const fieldToInsert = { 
      ...payload, 
      formId: formId
  };

  const insertedFields = await fieldRepo.insert(fieldToInsert)
  return {
    success: true,
    data: insertedFields,
    message: "Field added successfully",
  };
}
