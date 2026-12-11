# Build from the repo root: docker build -f apps/server/Dockerfile -t humanizer-server .
FROM node:24-slim AS build
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/
COPY packages/contract/package.json packages/contract/
RUN pnpm install --frozen-lockfile --filter "@humanizer/server..."
COPY packages/contract packages/contract
COPY apps/server apps/server
RUN pnpm --filter @humanizer/server build \
 && pnpm --filter @humanizer/server deploy --prod --legacy /out

FROM node:24-slim
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=build /out/package.json ./
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /repo/apps/server/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "dist/index.js"]
