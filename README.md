# Doctor App - Multi-Tenant SaaS Healthcare Platform

A **multi-tenant SaaS platform** that provides comprehensive healthcare management with **modular features** available on-demand. Doctors and clinics can subscribe to core features and activate add-on modules based on their specific needs.

## Platform Overview

This is a subscription-based SaaS platform designed to serve thousands of healthcare providers with:
- **Multi-tenancy**: Each clinic operates as an isolated tenant with dedicated data
- **Modular Architecture**: Enable/disable features based on subscription plan
- **Scalable Infrastructure**: Built to support global healthcare providers
- **Usage-Based Billing**: Pay for what you use (consultations, storage, AI features)

## Core Features (Base Plan)

- **In-Clinic Management**: Patient registration, appointment scheduling, billing
- **Desktop Application**: Offline-first Electron app for clinic operations
- **Patient Records**: Secure PHI-compliant patient data management
- **Basic Prescriptions**: Generate and print prescriptions
- **User Management**: Role-based access control (Doctor, Receptionist, Admin)

## Add-On Modules (On-Demand)

- 🎥 **Virtual Consulting**: Video consultations with patients globally
- 🤖 **AI Medical Scribe**: Automatic consultation notes and SOAP summaries
- 📢 **Marketing Suite**: SEO-optimized profiles, content generation, patient acquisition
- 💊 **Pharmacy Integration**: Internal pharmacy management and external pharmacy network
- 🌍 **International Patients**: Multi-currency, timezone support, GDPR compliance
- 📊 **Advanced Analytics**: Predictive models, custom dashboards, data export
- 🏥 **Multi-Location**: Manage multiple clinic locations
- 📱 **Patient Mobile App**: White-label mobile app for patients
- 🔗 **Health Stack Integration**: ABDM/Ayushman Bharat integration

## Architecture

This is a monorepo containing:

```
doctor-app/
├── apps/                    # Frontend applications
│   ├── desktop/            # Electron app for clinic operations
│   ├── web/                # Next.js web app for patients & doctors
│   └── mobile/             # React Native app for patients
├── services/               # Backend services
│   ├── api/                # NestJS core API service
│   ├── ai-service/         # Python FastAPI AI/ML service
│   └── video-service/      # Video consultation service
├── packages/               # Shared packages
│   ├── shared-types/       # TypeScript types
│   ├── ui-components/      # Shared React components
│   └── utils/              # Utility functions
└── infrastructure/         # DevOps and deployment
    ├── docker/
    └── kubernetes/
```

## Subscription Tiers

| Plan | Price/Month | Features | Limits |
|------|-------------|----------|--------|
| **Starter** | $29 | Core modules only | 1 doctor, 100 patients/month, 10GB storage |
| **Professional** | $99 | Core + 2 add-ons | 3 doctors, 500 patients/month, 50GB storage |
| **Business** | $299 | Core + 5 add-ons | Unlimited doctors, 2000 patients/month, 200GB |
| **Enterprise** | Custom | All modules | Unlimited + dedicated support + custom domain |

## Tech Stack

- **Frontend**: React, Next.js, Electron, TypeScript, TailwindCSS
- **Backend**: NestJS (API), Python FastAPI (AI service), PostgreSQL, MongoDB, Redis
- **Multi-Tenancy**: Row-level security, tenant isolation, feature flags
- **AI/ML**: OpenAI GPT-4, Whisper, Custom ML models
- **Video**: Agora.io
- **Payments**: Stripe/Razorpay for subscription management
- **Deployment**: Docker, Kubernetes, AWS/Azure/GCP

## Prerequisites

- Node.js >= 18.0.0
- Python >= 3.10
- PostgreSQL >= 14
- MongoDB >= 6.0
- Redis >= 7.0
- Docker (optional, for containerized development)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example environment file and configure:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- Database URLs
- API keys (OpenAI, Agora, payment gateways)
- SMTP settings
- Cloud storage credentials

### 3. Set Up Databases

Start databases using Docker Compose:

```bash
docker-compose up -d postgres mongodb redis
```

Or install them locally and configure the connection strings in `.env`.

### 4. Run Database Migrations

```bash
cd services/api
npx prisma migrate dev
```

### 5. Start Development Servers

Start all services:

```bash
npm run dev
```

Or start individual services:

```bash
npm run desktop    # Electron desktop app
npm run web        # Next.js web app
npm run api        # NestJS API server
npm run ai-service # Python AI service
```

## Development

### Available Scripts

- `npm run dev` - Start all services in development mode
- `npm run build` - Build all applications for production
- `npm run test` - Run tests across all packages
- `npm run lint` - Lint all code
- `npm run format` - Format code with Prettier
- `npm run clean` - Clean all build artifacts and node_modules

### Project Structure

Each directory has its own README and .claude.md files with detailed information:

- [apps/desktop/](./apps/desktop/.claude.md) - Desktop application
- [apps/web/](./apps/web/.claude.md) - Web application
- [services/api/](./services/api/.claude.md) - Core API service
- [services/ai-service/](./services/ai-service/.claude.md) - AI/ML service
- [packages/](./packages/.claude.md) - Shared packages

### Code Style

- TypeScript for all JavaScript code
- ESLint for linting
- Prettier for formatting
- Follow Airbnb style guide
- Write tests for critical functionality

### Git Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes and commit: `git commit -m "feat: your feature"`
3. Push to the branch: `git push origin feature/your-feature`
4. Create a Pull Request

## Testing

```bash
# Run all tests
npm run test

# Run tests for specific workspace
npm run test --workspace=services/api

# Run tests with coverage
npm run test:coverage
```

## Deployment

See [deployment documentation](./docs/deployment.md) for detailed deployment instructions.

### Production Build

```bash
npm run build
```

### Docker

Build and run with Docker:

```bash
docker-compose up --build
```

## Security & Compliance

- **HIPAA Compliance**: Patient data encryption, audit logs, access controls
- **GDPR Compliance**: Data privacy, right to deletion, consent management
- **Multi-Tenant Security**: Absolute data isolation between tenants, tenant-aware queries
- **Feature-Based Access**: Module access controlled by subscription and feature flags
- **Encryption**: Data at rest and in transit, per-tenant encryption keys (enterprise)
- **Security**: End-to-end encryption for video, secure storage, regular audits
- **Audit Logging**: All sensitive operations logged with tenant context

## Documentation

### Core Documentation
- **[Comprehensive Codebase Analysis](./docs/CODEBASE_ANALYSIS.md)** - Complete analysis of the entire application
- **[Architecture Overview](./docs/architecture/OVERVIEW.md)** - Detailed architecture documentation
- **[Implementation Summary](./IMPLEMENTATION_SUMMARY.md)** - What has been built and current status

### Technical Documentation
- [Database Schema](./docs/database-schema.md) - Database design and models
- [Feature Modules Specification](./docs/feature-modules-specification.md) - All 9 add-on modules
- [Docker Setup Guide](./docs/DOCKER_SETUP.md) - Docker development environment
- [API Documentation](./docs/api/README.md) - API endpoints (planned)
- [Design System](./docs/design-system.md) - UI/UX guidelines (planned)
- [Development Guide](./docs/development.md) - Development workflow (planned)

## Contributing

1. Follow the code style guidelines
2. Write tests for new features
3. Update documentation
4. Submit a pull request

## License

Proprietary - All rights reserved

## Support

For questions or support, contact: support@doctorapp.com
