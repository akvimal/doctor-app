@echo off
REM Docker Development Setup Script for Windows
setlocal enabledelayedexpansion

echo.
echo ====================================
echo   Doctor App - Docker Dev Setup
echo ====================================
echo.

REM Check if .env exists
if not exist .env (
    echo Creating .env file from .env.docker...
    copy .env.docker .env
    echo .env file created. Please update it with your configuration.
) else (
    echo .env file already exists.
)

echo.
echo Starting Docker services...
echo.

REM Start services
docker-compose up -d

if errorlevel 1 (
    echo.
    echo ERROR: Failed to start Docker services.
    echo Make sure Docker Desktop is running.
    pause
    exit /b 1
)

echo.
echo Waiting for services to be ready...
timeout /t 5 /nobreak > nul

REM Wait for PostgreSQL
echo Checking PostgreSQL...
:wait_postgres
docker-compose exec -T postgres pg_isready -U postgres > nul 2>&1
if errorlevel 1 (
    echo    Waiting for PostgreSQL...
    timeout /t 2 /nobreak > nul
    goto wait_postgres
)
echo PostgreSQL is ready!

REM Wait for Redis
echo Checking Redis...
:wait_redis
docker-compose exec -T redis redis-cli ping > nul 2>&1
if errorlevel 1 (
    echo    Waiting for Redis...
    timeout /t 2 /nobreak > nul
    goto wait_redis
)
echo Redis is ready!

echo.
echo Running database migrations...
docker-compose exec api npm run prisma:migrate:deploy

echo.
echo Seeding database...
docker-compose exec api npm run prisma:seed

echo.
echo ====================================
echo   Setup Complete!
echo ====================================
echo.
echo Services running:
echo    API:              http://localhost:3000/api/v1
echo    API Docs:         http://localhost:3000/api/v1/docs
echo    Adminer (DB):     http://localhost:8080
echo    Redis Commander:  http://localhost:8081
echo.
echo Demo Credentials:
echo    Clinic:   demo-clinic
echo    Email:    admin@democlinic.com
echo    Password: password123
echo.
echo Useful commands:
echo    docker-compose logs -f api       View API logs
echo    docker-compose ps                View running services
echo    docker-compose down              Stop all services
echo    docker-compose down -v           Stop and remove volumes
echo.
pause
