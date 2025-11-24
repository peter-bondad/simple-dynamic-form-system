import { BadRequest } from "@/error/http-error";
import { InsertFormDTO } from "../database/models/form.model";
import { FormRepository } from "@/database/repositories/form.repository";
import { FormVersionRepository } from "@/database/repositories/form-version.repository";

export async function createFormService(payload: InsertFormDTO) {

  if (!payload || typeof payload !== "object") {
    throw new BadRequest("Request body cannot be empty or malformed.");
  }

  if (!payload.name || payload.name.trim().length === 0) {
    throw new BadRequest("Name is required");
  }

  if (payload.name.length > 100) {
    throw new BadRequest("Name must be less than 100 characters.");
  }

  if (!payload.version || payload.version <= 0) {
    throw new BadRequest("Version must be a positive integer.");
  }

  console.log(`Payload: ${JSON.stringify(payload)}`);
  const formRepo = new FormRepository();
  const formData = await formRepo.insert(payload);

  const formVersionRepo = new FormVersionRepository()
  const versionData = await formVersionRepo.createVersion({
    formId: formData.id,
    version: formData.version,
    fieldsSnapshot: []
  })

  return {
    success: true,
    data: {
      id: formData.id,
      version: versionData.version
    },
    message: "Form created Successfully",
  };
}
