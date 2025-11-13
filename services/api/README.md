# Doctor App API - Multi-Tenant SaaS Backend

NestJS-based API service with multi-tenant architecture, feature flags, and modular design.

## Features

- 🏢 Multi-tenant architecture with row-level security
- 🎛️ Feature flag system for modular functionality
- 🔐 JWT-based authentication with role-based access control
- 💳 Subscription management with Stripe integration
- 📊 Usage tracking for billing
- 🔍 Full-text search with PostgreSQL
- ⚡ Redis caching for performance
- 📝 Comprehensive API documentation (Swagger)
- 🛡️ Security best practices (Helmet, CORS, Rate Limiting)

## Quick Start

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14
- Redis >= 7

### Installation

```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with initial data
npm run prisma:seed
```

### Development

```bash
# Start in development mode with hot-reload
npm run dev

# Start with debug mode
npm run start:debug
```

### Production

```bash
# Build the application
npm run build

# Start in production mode
npm run start:prod
```

## Project Structure

```
src/
├── main.ts                 # Application entry point
├── app.module.ts          # Root application module
├── common/                # Shared utilities and decorators
│   ├── decorators/       # Custom decorators (CurrentTenant, CurrentUser)
│   ├── guards/           # Auth guards, tenant guards
│   ├── interceptors/     # Logging, transformation
│   ├── middleware/       # Tenant context, logging
│   ├── filters/          # Exception filters
│   └── pipes/            # Validation pipes
├── config/               # Configuration modules
│   ├── database.config.ts
│   ├── jwt.config.ts
│   └── redis.config.ts
├── modules/
│   ├── core/            # Core modules (always available)
│   │   ├── auth/        # Authentication & authorization
│   │   ├── tenants/     # Tenant management
│   │   ├── users/       # User management
│   │   ├── patients/    # Patient records
│   │   ├── appointments/ # Appointment scheduling
│   │   ├── consultations/ # Consultation management
│   │   ├── prescriptions/ # Prescription management
│   │   └── billing/     # Billing & invoicing
│   ├── addons/          # Add-on modules (feature-gated)
│   │   ├── virtual-consulting/
│   │   ├── ai-scribe/
│   │   ├── marketing/
│   │   ├── pharmacy/
│   │   ├── international/
│   │   ├── analytics/
│   │   └── ...
│   └── shared/          # Shared services
│       ├── prisma/      # Prisma service
│       ├── redis/       # Redis service
│       ├── email/       # Email service
│       ├── sms/         # SMS service
│       └── storage/     # File storage service
└── types/               # TypeScript type definitions
```

## API Documentation

Once the server is running, API documentation is available at:
- Swagger UI: `http://localhost:3000/api/docs`
- OpenAPI JSON: `http://localhost:3000/api/docs-json`

## Testing

```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:cov
```

## Database

### Migrations

```bash
# Create a new migration
npm run prisma:migrate -- --name migration_name

# Apply migrations
npm run prisma:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Prisma Studio

```bash
# Open Prisma Studio (database GUI)
npm run prisma:studio
```

## Multi-Tenancy

### Tenant Context

Every request must include tenant context. The API supports two methods:

1. **Subdomain-based**: `clinic1.doctorapp.com`
2. **JWT-based**: Tenant ID embedded in JWT token

Tenant context is automatically set by `TenantMiddleware` and available via:

```typescript
import { CurrentTenant } from '@common/decorators/current-tenant.decorator';

@Get()
getData(@CurrentTenant() tenant: Tenant) {
  // tenant object available
}
```

### Row-Level Security

All queries automatically filter by tenant_id through Prisma middleware.

## Feature Flags

Check if a module is enabled for a tenant:

```typescript
import { RequireModule } from '@common/decorators/require-module.decorator';

@Get()
@RequireModule('virtual-consulting')
getVirtualConsultations() {
  // Only accessible if module is enabled
}
```

## Authentication

### JWT Structure

```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "doctor",
  "tenantId": "tenant_id",
  "features": {
    "virtual-consulting": true,
    "ai-scribe": false
  }
}
```

### Protected Routes

```typescript
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@modules/core/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@modules/core/auth/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('doctor', 'admin')
@Get()
getData() {
  // Only accessible by doctors and admins
}
```

## Environment Variables

See `.env.example` for all required environment variables.

## Security

- Helmet for HTTP headers security
- CORS configured for specific origins
- Rate limiting to prevent abuse
- Input validation with class-validator
- SQL injection protection via Prisma
- XSS protection
- CSRF protection for state-changing operations

## Performance

- Redis caching for frequently accessed data
- Database connection pooling
- Query optimization with indexes
- Pagination for large datasets
- Response compression

## Monitoring

- Health check endpoint: `/health`
- Metrics endpoint: `/metrics`
- Sentry integration for error tracking
- Structured logging with Winston

## License

Proprietary - All rights reserved
