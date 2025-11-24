import { factory } from "../lib/factory";
import { validator } from "../lib/validator";
import { type } from "arktype";
import { publishFormService } from "../services/publish-form.service";

const paramSchema = type({ formId: "string" });

export const publishFormController = factory.create(
  validator("param", paramSchema),
  async (c) => {
    const { formId } = c.req.valid("param");

    const result = await publishFormService(formId);

    return c.json(result, 200);
  }
);
