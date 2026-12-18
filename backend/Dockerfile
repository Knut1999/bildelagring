FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN pip install --no-cache-dir uv \
    && uv sync --frozen --no-dev --no-install-project --no-cache

COPY backend/main.py backend/database.py backend/models.py backend/schemas.py ./
COPY backend/auth/ ./auth/
COPY backend/pics/ ./pics/

RUN mkdir -p /app/uploads

EXPOSE 8000

CMD ["/app/.venv/bin/uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]