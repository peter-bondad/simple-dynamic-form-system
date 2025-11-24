import { BadRequest } from "@/error/http-error";
import { factory } from "@/lib/factory";
import { validator } from "@/lib/validator";
import { submitFormService } from "@/services/submit-form.service";
import { type } from "arktype";

const paramSchema = type({
  formId: "string",
});

const jsonSchema = type("Record<string, unknown>");

export const submitFormController = factory.create(
  validator("param", paramSchema),
  validator("json", jsonSchema),
  async (c) => {
    const param = c.req.valid("param");
    const body = c.req.valid("json");

    if (Object.keys(body).length === 0) {
      throw new BadRequest("No fields provided in the form submission");
    }

    const result = await submitFormService(param.formId, body);
    return c.json(result, 201);
  }
);
