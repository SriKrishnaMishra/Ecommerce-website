### Multi-stage Dockerfile: build frontend with Node, then build Python image to run Django/collectstatic

FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY ecommerce/frontend/package*.json ./
COPY ecommerce/frontend/ .
RUN npm ci --silent && npm run build

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
# system deps
RUN apt-get update && apt-get install -y build-essential libpq-dev --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# copy backend
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

# copy frontend build output into Django static files dir
RUN mkdir -p ecommerce/frontend/dist
COPY --from=frontend-builder /app/frontend/dist/ ecommerce/frontend/dist/

RUN python manage.py collectstatic --noinput

ENV PORT=8000
EXPOSE 8000
CMD ["gunicorn", "ecommerce.wsgi:application", "--bind", "0.0.0.0:8000"]
