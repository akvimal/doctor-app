#!/bin/bash

# Docker Development Setup Script
set -e

echo "🐳 Doctor App - Docker Development Setup"
echo "========================================"

# Check if .env exists, if not copy from .env.docker
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.docker..."
    cp .env.docker .env
    echo "✅ .env file created. Please update it with your configuration."
else
    echo "✅ .env file already exists."
fi

echo ""
echo "🚀 Starting Docker services..."
echo ""

# Start services
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 5

# Wait for postgres to be ready
echo "🔍 Checking PostgreSQL..."
until docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; do
    echo "   Waiting for PostgreSQL..."
    sleep 2
done
echo "✅ PostgreSQL is ready!"

# Wait for redis to be ready
echo "🔍 Checking Redis..."
until docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; do
    echo "   Waiting for Redis..."
    sleep 2
done
echo "✅ Redis is ready!"

echo ""
echo "🔨 Running database migrations..."
docker-compose exec api npm run prisma:migrate:deploy

echo ""
echo "🌱 Seeding database..."
docker-compose exec api npm run prisma:seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "📊 Services running:"
echo "   API:              http://localhost:3000/api/v1"
echo "   API Docs:         http://localhost:3000/api/v1/docs"
echo "   Adminer (DB):     http://localhost:8080"
echo "   Redis Commander:  http://localhost:8081"
echo ""
echo "🔐 Demo Credentials:"
echo "   Clinic:   demo-clinic"
echo "   Email:    admin@democlinic.com"
echo "   Password: password123"
echo ""
echo "📝 Useful commands:"
echo "   docker-compose logs -f api       # View API logs"
echo "   docker-compose ps                # View running services"
echo "   docker-compose down              # Stop all services"
echo "   docker-compose down -v           # Stop and remove volumes"
echo ""
