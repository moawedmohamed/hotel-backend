FROM node:20-alpine AS base
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml* ./

##* Dev stage 

FROM  base AS development

RUN pnpm install --frozen-lockfile
COPY . . 
CMD ["npm", "run", "start:dev"]

# * build stage 

FROM development AS build
RUN pnpm install --frozen-lockfile

#  * production stage 
FROM base AS production
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
CMD ["node", "dist/main.js"]