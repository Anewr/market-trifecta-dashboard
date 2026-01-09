# Multi-stage Dockerfile for Macro Market Tone Dashboard
# Stage 1: Build React frontend
FROM node:18-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Copy source files
COPY . .

# Build React app
RUN npm run build

# Stage 2: Python backend
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy Python requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy Python application files
COPY ingestion/ ./ingestion/
COPY scoring/ ./scoring/
COPY utils/ ./utils/
COPY api_server_production.py .
COPY *.py ./

# Copy built React app from frontend builder
COPY --from=frontend-builder /app/dist ./dist

# Copy data directory structure (if needed)
RUN mkdir -p data/snapshots data/raw

# Expose port
EXPOSE 8000

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PORT=8000

# Run the production server
CMD ["python", "api_server_production.py"]
