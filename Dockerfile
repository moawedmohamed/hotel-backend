FROM node:22-alpine AS base
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml* .npmrc* ./

##* Dev stage 

FROM  base AS development

RUN pnpm config set minimum-release-age 0 && pnpm install --frozen-lockfile --ignore-scripts
COPY . . 
CMD ["pnpm", "run", "start:dev"]

# * build stage 

FROM development AS build
RUN pnpm run build
RUN pnpm prune --prod 

# --- Production Stage ---
FROM base AS production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
CMD ["node", "-r", "newrelic", "dist/main.js"]
