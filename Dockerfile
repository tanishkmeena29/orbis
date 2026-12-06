FROM node:24-alpine

WORKDIR /app

COPY package.json server.js index.html styles.css app.js upsc-history.js ./
COPY assets ./assets

RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8765
ENV DB_PATH=/app/data/orbis.sqlite

EXPOSE 8765

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-8765}/api/health" || exit 1

CMD ["node", "server.js"]
