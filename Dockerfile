# Full-stack container for Hugging Face Spaces (Docker).
# Builds the React frontend, then serves it together with the Express API.
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
COPY web/package*.json ./web/
RUN npm install --prefix web
COPY web ./web
RUN npm run build --prefix web

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=7860
COPY package*.json ./
RUN npm install --omit=dev
COPY server ./server
COPY --from=build /app/web/dist ./web/dist
EXPOSE 7860
CMD ["node", "server/index.js"]
