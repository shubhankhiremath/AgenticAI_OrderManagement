#!/bin/sh
set -eu

if [ ! -f /tmp/olist.db ]; then
    cp /app/seed/olist.db /tmp/olist.db
fi

exec uvicorn backend.main:app --host 0.0.0.0 --port "${PORT:-8000}"
