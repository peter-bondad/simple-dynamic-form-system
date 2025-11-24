// src/controller/get-form-fields.controller.ts (New File)

import { factory } from "@/lib/factory";
import { validator } from "@/lib/validator";
import { getFormFieldsService } from "@/services/get-all-form-fields.service";

import { type } from "arktype";

const paramSchema = type({
  formId: "string", // Assuming 'string' is correct for your UUID
});

export const getFormFieldsController = factory.create(
  validator("param", paramSchema),
  async (c) => {
    const { formId } = c.req.valid("param");

    const result = await getFormFieldsService(formId);
    return c.json(result, 200);
  }
);