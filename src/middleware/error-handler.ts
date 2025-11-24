import { AppError } from "@/error/base-error";
import { ErrorHandler } from "hono";

// Helper to safely serialize error details
function safeStringify(obj: unknown): string {
  try {
    return JSON.stringify(
      obj,
      (_, value) =>
        value instanceof Error
          ? {
              name: value.name,
              message: value.message,
              stack:
                process.env.NODE_ENV === "production" ? undefined : value.stack,
              ...(value instanceof AppError && value.meta
                ? { meta: value.meta }
                : {}),
            }
          : value,
      2
    );
  } catch {
    return String(obj);
  }
}

// Helper to extract error details
function getErrorDetails(err: AppError) {
  const base = {
    success: false,
    message: err.message,
    code: err.name,
  };

  // Add metadata if it exists
  if (err.meta && Object.keys(err.meta).length > 0) {
    Object.assign(base, { meta: err.meta });
  }

  // Add validation errors if they exist
  if (err.details) {
    Object.assign(base, { errors: err.details });
  }

  return base;
}

export function getGlobalErrorHandler(): ErrorHandler {
  return (err, c) => {
    // Handle AppError instances
    if (err instanceof AppError) {
      console.error(
        `[${new Date().toISOString()}] [${err.name}] ${err.message}`,
        safeStringify({
          status: err.statusCode,
          path: c.req.path,
          method: c.req.method,
          meta: err.meta,
          stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
        })
      );

      return c.json(getErrorDetails(err), err.statusCode);
    }

    // Handle unexpected errors
    console.error(
      `[${new Date().toISOString()}] [UNHANDLED_ERROR]`,
      safeStringify({
        error: err,
        path: c.req.path,
        method: c.req.method,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
      })
    );

    return c.json(
      {
        success: false,
        message:
          process.env.NODE_ENV === "production"
            ? "An unexpected error occurred"
            : err.message || "An unexpected error occurred",
        code: "InternalServerError",
        ...(process.env.NODE_ENV === "development" && {
          stack: err.stack,
        }),
      },
      500
    );
  };
}
