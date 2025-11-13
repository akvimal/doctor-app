# Docker Setup Guide

## Overview

This guide covers the Docker-based development and production setup for the Doctor App platform. The application runs as a containerized multi-service environment with PostgreSQL, Redis, and the NestJS API.

## Prerequisites

- Docker Desktop 4.25+ (Windows/Mac) or Docker Engine 24+ (Linux)
- Docker Compose 2.20+
- At least 4GB RAM allocated to Docker
- 10GB free disk space

## Quick Start (Development)

### Windows

```cmd
# Run the automated setup script
scripts\docker-dev.bat
```

### Linux/Mac

```bash
# Make the script executable
chmod +x scripts/docker-dev.sh

# Run the automated setup
./scripts/docker-dev.sh
```

### Manual Setup

```bash
# 1. Copy environment file
cp .env.docker .env

# 2. Start all services
docker-compose up -d

# 3. Wait for services to be healthy (30-60 seconds)
docker-compose ps

# 4. Run database migrations
docker-compose exec api npm run prisma:migrate:deploy

# 5. Seed the database with demo data
docker-compose exec api npm run prisma:seed
```

## Services

### Development Environment

The development setup includes the following services:

| Service | Port | Description |
|---------|------|-------------|
| **API** | 3000 | NestJS API server |
| **PostgreSQL** | 5432 | Primary database |
| **Redis** | 6379 | Cache and session store |
| **Adminer** | 8080 | Database management UI |
| **Redis Commander** | 8081 | Redis management UI |

### Access URLs

- API Base: `http://localhost:3000/api/v1`
- API Documentation: `http://localhost:3000/api/v1/docs`
- Health Check: `http://localhost:3000/health`
- Database UI: `http://localhost:8080`
- Redis UI: `http://localhost:8081`

## Environment Variables

Create a `.env` file from the `.env.docker` template:

```bash
# Database Configuration
POSTGRES_USER=doctor_app
POSTGRES_PASSWORD=your_secure_password_here
POSTGRES_DB=doctor_app_db
DATABASE_URL=postgresql://doctor_app:your_secure_password_here@postgres:5432/doctor_app_db

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=optional_redis_password

# API Configuration
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret_key_here_change_in_production
JWT_REFRESH_EXPIRES_IN=7d

# Optional: Third-party Services
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
SENDGRID_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
```

### Security Notes

- Always change default passwords in production
- Use strong random strings for JWT secrets (at least 32 characters)
- Never commit `.env` file to version control
- Rotate secrets regularly

## Docker Compose Commands

### Starting Services

```bash
# Start all services in background
docker-compose up -d

# Start with logs visible
docker-compose up

# Start specific service
docker-compose up -d api
```

### Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (deletes all data!)
docker-compose down -v

# Stop specific service
docker-compose stop api
```

### Viewing Logs

```bash
# View all logs
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View specific service logs
docker-compose logs -f api

# View last 100 lines
docker-compose logs --tail=100
```

### Service Management

```bash
# Check service status
docker-compose ps

# Restart a service
docker-compose restart api

# Rebuild a service
docker-compose up -d --build api

# Execute command in running container
docker-compose exec api npm run prisma:studio
```

## Database Management

### Migrations

```bash
# Create a new migration
docker-compose exec api npm run prisma:migrate:dev

# Deploy migrations
docker-compose exec api npm run prisma:migrate:deploy

# Reset database (destructive!)
docker-compose exec api npm run prisma:migrate:reset

# View migration status
docker-compose exec api npm run prisma:migrate:status
```

### Seeding

```bash
# Seed the database
docker-compose exec api npm run prisma:seed

# Access Prisma Studio
docker-compose exec api npm run prisma:studio
# Then open http://localhost:5555
```

### Backup and Restore

```bash
# Backup database
docker-compose exec postgres pg_dump -U doctor_app doctor_app_db > backup.sql

# Restore database
docker-compose exec -T postgres psql -U doctor_app doctor_app_db < backup.sql
```

## Production Deployment

### Production Configuration

The `docker-compose.prod.yml` file includes:
- Nginx reverse proxy with SSL support
- Production-optimized Node.js build
- Resource limits and health checks
- No exposed database ports
- Automatic restart policies

### Deploy to Production

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d

# View production logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Production Environment

Update `.env` for production:

```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:password@db-host:5432/db_name
REDIS_HOST=redis-host
JWT_SECRET=very_strong_secret_minimum_32_characters
```

### SSL Configuration

1. Obtain SSL certificates (Let's Encrypt recommended)
2. Update `infrastructure/nginx/nginx.conf`:
   - Uncomment HTTPS server block
   - Update certificate paths
   - Enable HTTP to HTTPS redirect

## Troubleshooting

### Services Won't Start

```bash
# Check Docker is running
docker info

# Check service logs for errors
docker-compose logs api
docker-compose logs postgres

# Restart Docker Desktop (Windows/Mac)
# Or restart Docker service (Linux)
sudo systemctl restart docker
```

### Database Connection Issues

```bash
# Check PostgreSQL is healthy
docker-compose exec postgres pg_isready -U doctor_app

# Verify connection string
docker-compose exec api env | grep DATABASE_URL

# Check PostgreSQL logs
docker-compose logs postgres
```

### Port Conflicts

If you get "port already in use" errors:

```bash
# Check what's using the port (Windows)
netstat -ano | findstr :3000

# Check what's using the port (Linux/Mac)
lsof -i :3000

# Change ports in docker-compose.yml
ports:
  - "3001:3000"  # Map to different host port
```

### Container Memory Issues

```bash
# Check container resource usage
docker stats

# Increase Docker memory limit in Docker Desktop settings
# Recommended: 4GB minimum, 8GB for development
```

### Migration Failures

```bash
# Check migration status
docker-compose exec api npm run prisma:migrate:status

# View detailed error logs
docker-compose logs api

# Reset and reapply migrations (development only)
docker-compose exec api npm run prisma:migrate:reset
```

### Clear All Data and Restart

```bash
# Stop services and remove volumes
docker-compose down -v

# Remove all containers, networks, and images
docker-compose down --rmi all

# Start fresh
docker-compose up -d

# Run migrations and seed
docker-compose exec api npm run prisma:migrate:deploy
docker-compose exec api npm run prisma:seed
```

## Development Workflow

### Hot Reload

The API service uses volume mounting for hot reload:

```yaml
volumes:
  - ./services/api/src:/app/src
  - ./services/api/prisma:/app/prisma
```

Changes to source files automatically restart the API.

### Adding Dependencies

```bash
# Install new package
docker-compose exec api npm install package-name

# Rebuild to persist in image
docker-compose up -d --build api
```

### Database Schema Changes

```bash
# 1. Edit prisma/schema.prisma
# 2. Create migration
docker-compose exec api npm run prisma:migrate:dev --name add_new_field

# 3. Migration is auto-applied
```

### Testing

```bash
# Run unit tests
docker-compose exec api npm run test

# Run e2e tests
docker-compose exec api npm run test:e2e

# Run with coverage
docker-compose exec api npm run test:cov
```

## Performance Optimization

### Production Build

The production Dockerfile uses multi-stage builds:

1. **Dependencies stage**: Installs production dependencies
2. **Development stage**: Adds dev dependencies
3. **Builder stage**: Compiles TypeScript
4. **Production stage**: Minimal runtime image

### Caching Strategy

- Layer caching for dependencies
- Separate source code changes from dependency changes
- BuildKit for parallel builds

### Resource Limits

Recommended resource limits (production):

```yaml
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 2G
    reservations:
      cpus: '1'
      memory: 1G
```

## Monitoring

### Health Checks

All services include health checks:

```bash
# Check health status
docker-compose ps

# API health endpoint
curl http://localhost:3000/health
```

### Logs

```bash
# Stream logs to file
docker-compose logs -f > logs.txt

# Use structured logging in production
# Configure log rotation in Docker daemon
```

### Metrics

Consider adding:
- Prometheus for metrics collection
- Grafana for visualization
- ELK stack for log aggregation

## Security Best Practices

1. **Never expose database ports in production**
2. **Use secrets management** (Docker Secrets, AWS Secrets Manager)
3. **Run containers as non-root user** (already configured)
4. **Keep images updated** regularly
5. **Scan images for vulnerabilities**: `docker scan doctor-app-api`
6. **Use private registries** for production images
7. **Enable Docker Content Trust**
8. **Implement network policies**

## Demo Credentials

After seeding, use these credentials to test:

```
Clinic Slug: demo-clinic
Email: admin@democlinic.com
Password: password123
```

Additional test accounts:
- Doctor: `doctor@democlinic.com` / `password123`
- Receptionist: `receptionist@democlinic.com` / `password123`

## Next Steps

1. Review and update `.env` with your configuration
2. Run the setup script for your platform
3. Access API documentation at `http://localhost:3000/api/v1/docs`
4. Test the demo credentials
5. Review the database schema in Adminer
6. Start building your features

## Support

For issues and questions:
- Check logs: `docker-compose logs -f`
- Review this documentation
- Check the main README.md
- Review NestJS and Prisma documentation

## Useful Links

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
