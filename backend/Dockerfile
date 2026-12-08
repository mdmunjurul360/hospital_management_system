# Hospital Management System - Backend (NestJS + Prisma + SQLite demo)
# Built and run by Render (free Docker web service) or any Docker host.
FROM node:20-slim

# Prisma needs OpenSSL on Debian slim images.
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies first (better layer caching).
# Dev dependencies are needed: Prisma CLI, ts-node (seed), Nest CLI, TypeScript.
COPY package.json package-lock.json ./
RUN npm ci --include=dev

# Generate the Prisma client, then copy the rest and build.
COPY prisma ./prisma
RUN npx prisma generate
COPY . .
RUN npm run build

ENV NODE_ENV=production
# Demo database lives in /tmp: on free/ephemeral hosting it resets on
# every restart/redeploy and is re-seeded with dummy data on start.
ENV DATABASE_URL=file:/tmp/hospital-demo.db
# JWT_SECRET must come from the host environment (Render generates one
# via render.yaml). Never bake a real secret into the image.
EXPOSE 3000

# On start: create tables, seed dummy data, then run the API.
# The app listens on process.env.PORT (set by Render) or 3000 locally.
CMD ["sh", "-c", "npx prisma db push --skip-generate && npx prisma db seed && npm run start:prod"]
