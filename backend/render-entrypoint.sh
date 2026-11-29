#!/bin/sh
set -eu

chown app:app /data
exec gosu app sh -c 'python -m backend.prepare_deployment && exec uvicorn backend.main:app --host 0.0.0.0 --port "${PORT:-8000}"'
