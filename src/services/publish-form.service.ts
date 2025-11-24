import { FormRepository } from "../database/repositories/form.repository";
import { FieldRepository } from "../database/repositories/field.repository";
import { FormVersionRepository } from "../database/repositories/form-version.repository";
import { BadRequest } from "../error/http-error";

export async function publishFormService(formId: string) {
  const formRepo = new FormRepository();
  const fieldRepo = new FieldRepository();
  const versionRepo = new FormVersionRepository();

  const form = await formRepo.getById(formId);
  if (!form) throw new BadRequest("Form not found");

  const fields = await fieldRepo.getAllFieldsByFormId(formId);
  if (fields.length === 0) throw new BadRequest("Cannot publish empty form");

  const newVersionNumber = form.version + 1;

    const snapshot = fields.map(f => ({
    id: f.id,
    name: f.name,
    label: f.label,
    fieldType: f.fieldType,
    required: f.required,
    order: f.order,
    defaultValue: f.defaultValue,
    options: f.options,
    config: f.config
  }));

  const newVersion = await versionRepo.createVersion({
    formId,
    version: newVersionNumber,
    fieldsSnapshot: snapshot,
  });

  await formRepo.updateVersion(formId, newVersionNumber);

  return {
    success: true,
    message: "Form published successfully",
    version: newVersion.version,
  };
}
