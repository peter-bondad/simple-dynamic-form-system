FROM node:20-alpine

WORKDIR /app

RUN corepack enable

# Copy manifest files
COPY package.json pnpm-lock.yaml ./

# Install all deps (dev + prod)
RUN pnpm install --frozen-lockfile

# Copy everything
COPY . .

# Expose port for Hono
EXPOSE 3000

# Run dev server
CMD ["pnpm", "dev"]
