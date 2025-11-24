import { AppError, AppErrorStatusCode } from "./base-error";

export class BadRequest extends AppError {
  constructor(
    message: string,
    validationErrors?: { field: string; message: string }[]
  ) {
    super(message, 400 as AppErrorStatusCode, { validationErrors });
  }
}

export class NotFound extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 404 as AppErrorStatusCode, details);
  }
}

export class Unauthorized extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 401 as AppErrorStatusCode, details);
  }
}

export class Forbidden extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 403 as AppErrorStatusCode, details);
  }
}

export class UnprocessableEntity extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 422 as AppErrorStatusCode, details);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 500 as AppErrorStatusCode, details);
  }
}
