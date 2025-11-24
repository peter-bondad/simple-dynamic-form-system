import { defaultValue, fieldTypeDefinition, InsertFieldDTO } from "@/database/models/field.model";
import { factory } from "@/lib/factory";
import { validator } from "@/lib/validator";
import { addFormFieldService } from "@/services/add-form-field.service";
import { type } from "arktype";

const paramSchema = type({
  formId: "string",
});

const jsonSchema = fieldTypeDefinition.and({
  name: "string",
  label: "string",
  required: "boolean",
  order: "number.integer > 0",
  defaultValue: defaultValue,
  "multiple?": "boolean",
});

export const addFormFieldController = factory.create(
  validator("json", jsonSchema),
  validator("param", paramSchema),
  async (c) => {
    const body = c.req.valid("json");
    const param = c.req.valid("param");

    const insertPayload = body as InsertFieldDTO;

    const result = await addFormFieldService(param.formId, insertPayload);
    return c.json(result, 201);
  }
);
