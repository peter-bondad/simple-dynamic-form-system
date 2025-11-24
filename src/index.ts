import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { getGlobalErrorHandler } from "./middleware/error-handler";
import { createFormController } from "./controller/create-form.controller";
import { logger } from "hono/logger";
import { addFormFieldController } from "./controller/add-field-form.controller";
import { getFormFieldsController } from "./controller/get-all-form-fields.controller";
import { submitFormController } from "./controller/submit-form.controller";
import { getCompleteFormWithSubmission } from "./controller/get-complete-form.controller";
import { publishFormController } from "./controller/publish-form.controller";
import { getAllSubmissionsController } from "./controller/get-all-submissions.controller";

const app = new Hono()

  .basePath("/api")

  .onError(getGlobalErrorHandler())

  .use(logger())

  // forms
  .post("/form", ...createFormController)
  .get("/forms/:formId/submissions/:submissionId", ...getCompleteFormWithSubmission)
  .patch("/forms/:formId/publish", ...publishFormController)

  // submissions
   .post("/forms/:formId/submissions", ...submitFormController)
   .get("/forms/:formId/submissions", ...getAllSubmissionsController)

  // fields
  .post("/forms/:formId/fields", ...addFormFieldController)
  .get("/forms/:formId/fields", ...getFormFieldsController); 
  
serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
