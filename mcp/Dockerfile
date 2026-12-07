# Public dataset only. No secrets. Streamable HTTP on port 8080, path /mcp.
# Build from this directory: docker build -t machinepass-mcp .
FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json tsconfig.json ./
COPY src ./src

RUN npm ci \
  && npm run build \
  && npm prune --omit=dev \
  && npm cache clean --force \
  && mkdir -p /data

ADD https://raw.githubusercontent.com/haquearsh/machinepass-data/v0.1.0/data/machines.json /data/machines.json
ADD https://raw.githubusercontent.com/haquearsh/machinepass-data/v0.1.0/data/institutions.json /data/institutions.json
ADD https://raw.githubusercontent.com/haquearsh/machinepass-data/v0.1.0/data/taxonomy.json /data/taxonomy.json
ADD https://raw.githubusercontent.com/haquearsh/machinepass-data/v0.1.0/data/rates.json /data/rates.json

RUN chown -R node:node /data /app

ENV MACHINEPASS_DATA_DIR=/data
ENV HOST=0.0.0.0
ENV PORT=8080
ENV NODE_ENV=production

USER node
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8080/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/index.js", "--http", "--host", "0.0.0.0", "--port", "8080"]
