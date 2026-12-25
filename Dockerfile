# The Workplace web app, built from `main` by Coolify (docs/setup-stories.md, WP-125).
# The Node version is the one in .nvmrc; the digest keeps every build on the same base.
FROM node:24.24.0-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global "$(node --print 'require("./package.json").packageManager.split("+")[0]')"
# No package may run code while the image is built. The app needs no install script; the only one
# allowed in pnpm-workspace.yaml sets up git hooks, and there is no git here.
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY . .
RUN node_modules/.bin/next build

FROM node:24.24.0-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
# The code stays read-only for the running user; Next.js writes only its cache.
RUN install --directory --owner=node --group=node .next/cache

# Coolify passes the commit it builds. Without it the health route cannot say what is running, so
# the build stops here and the version that is live stays live.
ARG SOURCE_COMMIT
RUN test -n "$SOURCE_COMMIT" || { echo "SOURCE_COMMIT is not set" >&2; exit 1; }
ENV WP_GIT_SHA=$SOURCE_COMMIT

USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "--eval", "fetch('http://127.0.0.1:3000/api/workplace/v1/health').then((answer) => process.exit(answer.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
