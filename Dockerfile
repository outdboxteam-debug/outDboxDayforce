FROM node:20-alpine AS client-build

WORKDIR /build/client
COPY dayforce-client/package.json dayforce-client/package-lock.json ./
RUN npm ci
COPY dayforce-client/ ./
RUN npm run build

FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /application
COPY dayforce-server/requirements.txt ./dayforce-server/requirements.txt
RUN pip install --no-cache-dir -r dayforce-server/requirements.txt

COPY dayforce-server/app ./dayforce-server/app
COPY --from=client-build /build/client/dist ./dayforce-client/dist

WORKDIR /application/dayforce-server/app
EXPOSE 10000
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-10000}"]
