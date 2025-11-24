import { insertFormDTO } from "@/database/models/form.model";
import { factory } from "@/lib/factory";
import { validator } from "@/lib/validator";
import { createFormService } from "@/services/create-form.service";
import { InsertFormDTO } from "@/database/models/form.model";

export const createFormController = factory.create(
  validator("json", insertFormDTO),
  async (c) => {
    const body: InsertFormDTO = c.req.valid("json");

    const result = await createFormService(body);
    return c.json(result, 201);
  }
);
