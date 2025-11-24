import { createFactory } from "hono/factory";

type Env = {
  Bindings: {
    // Add types as needed
  };
  Variables: {
    // Add types as needed
  };
};

const factory = createFactory<Env>()

const factoryConfig = {
  handlers: factory.createHandlers,
  middlewares: factory.createMiddleware
};

export { factoryConfig }