FROM node:20-alpine AS frontend-build

WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000 \
    DATABASE_URL=sqlite:////data/olist.db \
    CHROMA_PATH=/data/chroma \
    HF_HOME=/data/huggingface

WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --uid 10001 app \
    && mkdir -p /data \
    && chown app:app /data

COPY requirements-full.txt ./
RUN pip install --no-cache-dir -r requirements-full.txt

COPY backend/ ./backend/
COPY dataset/ ./dataset/
COPY knowledge_base/ ./knowledge_base/
COPY --from=frontend-build /frontend/dist ./frontend/dist

USER app
EXPOSE 8000

CMD ["sh", "-c", "python -m backend.prepare_deployment && exec uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
