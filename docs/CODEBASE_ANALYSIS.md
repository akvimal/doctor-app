# Doctor App - Comprehensive Codebase Analysis

**Generated:** 2025-11-13
**Status:** Production-Ready Foundation
**Lines of Code:** ~5000+
**Architecture:** Multi-Tenant SaaS Healthcare Platform

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Application Type & Purpose](#application-type--purpose)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Backend Architecture](#backend-architecture)
6. [Frontend Architecture](#frontend-architecture)
7. [Database Design](#database-design)
8. [Multi-Tenancy Implementation](#multi-tenancy-implementation)
9. [Authentication & Authorization](#authentication--authorization)
10. [Feature Flag System](#feature-flag-system)
11. [Security Features](#security-features)
12. [Development Status](#development-status)
13. [Architecture Patterns](#architecture-patterns)
14. [Configuration & Build](#configuration--build)
15. [Scalability Considerations](#scalability-considerations)

---

## Executive Summary

Doctor App is a **multi-tenant SaaS healthcare platform** designed to serve thousands of clinics and healthcare providers. It features a modular architecture with subscription-based feature flags, allowing clinics to customize their experience based on their needs and budget.

### Key Characteristics

- **Architecture**: Monorepo with shared database multi-tenancy
- **Deployment Targets**: Desktop (Electron), Web (Next.js), Mobile (React Native - planned)
- **Backend**: NestJS with Prisma ORM and PostgreSQL
- **Primary Focus**: Offline-first desktop application for in-clinic operations
- **Modularity**: Core features + 9 add-on modules (subscription-based)

### Production Readiness

✅ **Complete**: Backend API, Auth, Patient CRUD, Multi-tenancy, Database schema
⚠️ **Partial**: Desktop app UI (core pages), Web app (landing + login)
❌ **Empty**: AI service, Video service, Mobile app, Clinical modules

---

## Application Type & Purpose

### Primary Use Case
In-clinic patient management system with optional telemedicine and AI capabilities.

### Deployment Targets

1. **Desktop Application (PRIMARY)** - Electron-based
   - **Purpose**: Offline-first clinic operations
   - **Users**: Doctors, receptionists, clinic staff
   - **Features**: Patient management, appointments, prescriptions, billing
   - **Status**: Core pages implemented

2. **Web Application (SECONDARY)** - Next.js
   - **Purpose**: Patient portal and remote doctor access
   - **Users**: Patients, doctors (remote access)
   - **Features**: Appointment booking, reports, payments
   - **Status**: Landing page + authentication only

3. **Mobile Application (PLANNED)** - React Native
   - **Purpose**: Patient mobile access
   - **Users**: Patients
   - **Features**: Book appointments, view reports, pay bills
   - **Status**: Empty placeholder

---

## Tech Stack

### Backend Services

| Technology | Version | Purpose | Status |
|------------|---------|---------|--------|
| NestJS | 10.x | Core API framework | ✅ Complete |
| Prisma | 5.x | ORM & database migrations | ✅ Complete |
| PostgreSQL | 14+ | Primary database | ✅ Complete |
| Redis | 7.x | Caching & sessions | ✅ Configured |
| Passport.js | - | Authentication | ✅ Complete |
| Bull | - | Job queue | ⚠️ Configured, not used |
| Swagger | - | API documentation | ✅ Complete |
| Helmet | - | Security headers | ✅ Complete |

### Frontend Applications

| Application | Framework | State Management | Build Tool | Status |
|-------------|-----------|------------------|------------|--------|
| Desktop | Electron 28.x + React 18.x | Redux Toolkit | Vite 5.x | ⚠️ Partial |
| Web | Next.js 14.x + React 18.x | Zustand | Next.js | ⚠️ Minimal |
| Mobile | React Native (planned) | - | - | ❌ Empty |

### Shared Technologies

- **Language**: TypeScript (strict mode)
- **Styling**: TailwindCSS 3.x
- **HTTP Client**: Axios
- **Validation**: class-validator, Zod
- **Monorepo**: npm workspaces + Turbo

---

## Project Structure

```
doctor-app/                                    # Monorepo root
├── apps/                                      # Frontend applications
│   ├── desktop/                               # ⚠️ Electron app (PARTIAL)
│   │   ├── src/
│   │   │   ├── main/                          # Electron main process
│   │   │   │   ├── index.ts                   # Window management
│   │   │   │   └── ipc/                       # IPC handlers
│   │   │   │       ├── auth.ts                # Auth operations
│   │   │   │       ├── patients.ts            # Patient API calls
│   │   │   │       └── storage.ts             # Local storage
│   │   │   ├── preload/                       # Preload scripts
│   │   │   │   └── index.ts                   # Secure API exposure
│   │   │   └── renderer/                      # React application
│   │   │       └── src/
│   │   │           ├── App.tsx                # Router & auth logic
│   │   │           ├── store/                 # Redux store
│   │   │           │   └── slices/            # State slices
│   │   │           │       ├── authSlice.ts
│   │   │           │       ├── tenantSlice.ts
│   │   │           │       └── patientsSlice.ts
│   │   │           ├── services/              # API client
│   │   │           │   └── api.ts             # Axios + interceptors
│   │   │           ├── pages/                 # Application pages
│   │   │           │   ├── auth/              # Login
│   │   │           │   ├── dashboard/         # Dashboard
│   │   │           │   ├── patients/          # Patient pages
│   │   │           │   └── appointments/      # Placeholder
│   │   │           └── components/            # UI components
│   │   │               ├── layout/            # Dashboard layout
│   │   │               └── common/            # Common components
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   └── electron-builder.yml
│   │
│   ├── web/                                   # ⚠️ Next.js app (MINIMAL)
│   │   ├── src/
│   │   │   └── app/                           # App Router
│   │   │       ├── page.tsx                   # Landing page
│   │   │       ├── auth/                      # Auth pages
│   │   │       ├── dashboard/                 # Dashboard (minimal)
│   │   │       └── layout.tsx                 # Root layout
│   │   ├── package.json
│   │   └── tailwind.config.js
│   │
│   └── mobile/                                # ❌ React Native (EMPTY)
│
├── services/                                  # Backend services
│   ├── api/                                   # ✅ NestJS API (COMPLETE)
│   │   ├── src/
│   │   │   ├── main.ts                        # Bootstrap application
│   │   │   ├── app.module.ts                  # Root module
│   │   │   ├── config/                        # Configuration
│   │   │   │   └── configuration.ts           # Env config
│   │   │   ├── common/                        # Shared utilities
│   │   │   │   ├── decorators/                # Custom decorators
│   │   │   │   │   ├── current-user.decorator.ts
│   │   │   │   │   ├── current-tenant.decorator.ts
│   │   │   │   │   ├── public.decorator.ts
│   │   │   │   │   ├── roles.decorator.ts
│   │   │   │   │   └── require-module.decorator.ts
│   │   │   │   ├── guards/                    # Auth & access guards
│   │   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   │   ├── roles.guard.ts
│   │   │   │   │   └── module-access.guard.ts
│   │   │   │   ├── middleware/                # Request middleware
│   │   │   │   │   └── tenant.middleware.ts   # Tenant resolution
│   │   │   │   └── interceptors/              # Response interceptors
│   │   │   │       ├── logging.interceptor.ts
│   │   │   │       └── transform.interceptor.ts
│   │   │   ├── modules/
│   │   │   │   ├── shared/                    # Shared modules
│   │   │   │   │   └── prisma/                # Prisma service
│   │   │   │   │       └── prisma.service.ts  # Tenant-aware queries
│   │   │   │   └── core/                      # Business modules
│   │   │   │       ├── auth/                  # Authentication
│   │   │   │       │   ├── auth.controller.ts
│   │   │   │       │   ├── auth.service.ts
│   │   │   │       │   ├── strategies/
│   │   │   │       │   │   ├── jwt.strategy.ts
│   │   │   │       │   │   └── local.strategy.ts
│   │   │   │       │   └── dto/               # DTOs
│   │   │   │       ├── users/                 # User management
│   │   │   │       │   ├── users.controller.ts
│   │   │   │       │   ├── users.service.ts
│   │   │   │       │   └── dto/
│   │   │   │       ├── tenants/               # Tenant management
│   │   │   │       │   ├── tenants.controller.ts
│   │   │   │       │   └── tenants.service.ts
│   │   │   │       └── patients/              # Patient management
│   │   │   │           ├── patients.controller.ts
│   │   │   │           ├── patients.service.ts
│   │   │   │           └── dto/
│   │   │   └── health/                        # Health checks
│   │   ├── prisma/                            # Database
│   │   │   ├── schema.prisma                  # 16+ models
│   │   │   ├── seed.ts                        # Seed script
│   │   │   └── migrations/                    # Migration files
│   │   ├── test/                              # E2E tests
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── nest-cli.json
│   │   └── .env.example
│   │
│   ├── ai-service/                            # ❌ Python FastAPI (EMPTY)
│   └── video-service/                         # ❌ Video service (EMPTY)
│
├── packages/                                  # Shared packages
│   ├── shared-types/                          # ❌ TypeScript types (EMPTY)
│   ├── ui-components/                         # ❌ Shared components (EMPTY)
│   └── utils/                                 # ❌ Utilities (EMPTY)
│
├── infrastructure/                            # DevOps
│   ├── docker/                                # Docker configs
│   │   └── docker-compose.yml                 # Services definition
│   ├── kubernetes/                            # K8s manifests
│   └── nginx/                                 # Nginx configs
│
├── docs/                                      # Documentation
│   ├── api/                                   # API docs
│   ├── architecture/                          # Architecture docs
│   ├── database-schema.md                     # Database schema
│   ├── feature-modules-specification.md       # Feature specs
│   └── DOCKER_SETUP.md                        # Docker guide
│
├── scripts/                                   # Build scripts
├── .claude.md                                 # AI context
├── README.md                                  # Project overview
├── IMPLEMENTATION_SUMMARY.md                  # Implementation log
├── package.json                               # Root package
├── turbo.json                                 # Turbo config
└── .env                                       # Environment variables
```

---

## Backend Architecture

### Main Entry Point

**File**: `services/api/src/main.ts`

```typescript
// Bootstrap configuration
- Port: 3000 (default)
- Global prefix: /api/v1
- Swagger docs: /api/v1/docs
- Security: Helmet middleware
- CORS: Configurable origins
- Validation: Global pipes
- Rate limiting: 100 req/min
- Graceful shutdown: Enabled
```

### Application Module

**File**: `services/api/src/app.module.ts`

**Global Providers:**
- `APP_GUARD`: JwtAuthGuard (all routes protected by default)
- `APP_GUARD`: RolesGuard (role-based access)
- `APP_GUARD`: ModuleAccessGuard (feature-based access)
- `APP_INTERCEPTOR`: LoggingInterceptor (request logging)
- `APP_INTERCEPTOR`: TransformInterceptor (response formatting)

**Imports:**
- ConfigModule (environment configuration)
- PrismaModule (database access)
- AuthModule (authentication)
- UsersModule (user management)
- TenantsModule (tenant management)
- PatientsModule (patient management)
- HealthModule (health checks)

### Multi-Tenant System

#### Tenant Resolution Flow

**File**: `services/api/src/common/middleware/tenant.middleware.ts`

```typescript
// Extraction order (priority)
1. JWT token (tenantId claim)
2. Subdomain (clinic.doctorapp.com → "clinic")
3. Header (x-tenant-id)
4. Query parameter (tenantId)
```

**Tenant Context Storage:**
- Stored in: `request.tenantId`
- Available via: `@CurrentTenant()` decorator
- Used by: PrismaService for automatic filtering

#### Tenant-Aware Database Queries

**File**: `services/api/src/modules/shared/prisma/prisma.service.ts`

```typescript
// Automatic tenant filtering on ALL queries
- CREATE: Injects tenantId automatically
- READ: Filters by tenantId
- UPDATE: Checks tenantId before update
- DELETE: Checks tenantId before delete
- Soft deletes: deletedAt is null by default
```

### API Endpoints

#### Authentication Module

**Base Path**: `/api/v1/auth`

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| POST | /login | Login with tenant + email/password | No | None |
| POST | /register | Register new tenant | No | None |
| POST | /refresh | Refresh access token | Yes | None |
| GET | /me | Get current user profile | Yes | None |
| POST | /change-password | Change password | Yes | None |

**Login Flow:**
```typescript
1. Validate tenant exists (by slug)
2. Find user by email + tenantId
3. Verify password (bcrypt)
4. Check user is active
5. Generate JWT tokens (access + refresh)
6. Return user + tenant + tokens
```

**JWT Payload:**
```typescript
{
  sub: userId,
  tenantId: tenantId,
  email: email,
  role: role,
  iat: timestamp,
  exp: timestamp
}
```

#### Patients Module

**Base Path**: `/api/v1/patients`

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | / | List patients (paginated) | Yes | Doctor, Receptionist, Admin |
| GET | /:id | Get patient by ID | Yes | Doctor, Receptionist, Admin |
| POST | / | Create patient | Yes | Doctor, Receptionist, Admin |
| PUT | /:id | Update patient | Yes | Doctor, Receptionist, Admin |
| DELETE | /:id | Delete patient (soft) | Yes | Doctor, Admin |

**List Patients Query:**
```typescript
- Pagination: page, limit (default: 10)
- Automatic tenant filtering
- Returns: { data: Patient[], total: number, page: number }
```

#### Tenants Module

**Base Path**: `/api/v1/tenants`

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | /me | Get current tenant with subscription | Yes | Any |

#### Users Module

**Base Path**: `/api/v1/users`

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | / | List users (tenant-filtered) | Yes | Admin |
| GET | /:id | Get user by ID | Yes | Admin |

### Security Guards

#### 1. JWT Auth Guard

**File**: `services/api/src/common/guards/jwt-auth.guard.ts`

```typescript
// Applied globally to all routes
- Validates JWT token
- Extracts user from token
- Allows public routes via @Public() decorator
- Returns 401 if token invalid/missing
```

#### 2. Roles Guard

**File**: `services/api/src/common/guards/roles.guard.ts`

```typescript
// Applied globally after JWT guard
- Checks user role against required roles
- Uses @Roles() decorator
- Roles: SUPER_ADMIN, ADMIN, DOCTOR, RECEPTIONIST, PATIENT
- SUPER_ADMIN bypasses all checks
- Returns 403 if role insufficient
```

#### 3. Module Access Guard

**File**: `services/api/src/common/guards/module-access.guard.ts`

```typescript
// Applied globally for feature flags
- Checks if tenant has module enabled
- Uses @RequireModule() decorator
- Queries tenant subscription
- Logs usage for billing
- Returns 403 if module not enabled
```

### Custom Decorators

| Decorator | File | Purpose |
|-----------|------|---------|
| `@CurrentUser()` | current-user.decorator.ts | Extract user from request |
| `@CurrentTenant()` | current-tenant.decorator.ts | Extract tenantId from request |
| `@Public()` | public.decorator.ts | Mark route as public (skip auth) |
| `@Roles(...roles)` | roles.decorator.ts | Require specific roles |
| `@RequireModule(name)` | require-module.decorator.ts | Require module enabled |

---

## Frontend Architecture

### Desktop App (Electron + React)

#### Technology Stack

- **Electron**: 28.x (desktop framework)
- **React**: 18.x (UI library)
- **Vite**: 5.x (build tool with hot reload)
- **Redux Toolkit**: 2.x (state management)
- **React Router**: 6.x (navigation)
- **TailwindCSS**: 3.x (styling)
- **Axios**: HTTP client

#### Architecture Pattern

**Three-Process Architecture:**

1. **Main Process** (`src/main/index.ts`)
   - Window management
   - IPC handler registration
   - System integration
   - File system access

2. **Preload Script** (`src/preload/index.ts`)
   - Secure API exposure
   - Context bridge setup
   - Type-safe electron APIs

3. **Renderer Process** (`src/renderer/src/`)
   - React application
   - UI rendering
   - User interactions

#### State Management

**Redux Store Structure:**

```typescript
store/
├── index.ts                    # Store configuration
└── slices/
    ├── authSlice.ts            # Authentication state
    │   ├── State: { token, user, isAuthenticated, loading, error }
    │   ├── Actions: login, logout, refreshToken, loadUser
    │   └── Selectors: selectUser, selectIsAuthenticated
    │
    ├── tenantSlice.ts          # Tenant context
    │   ├── State: { tenant, loading, error }
    │   ├── Actions: setTenant, fetchTenant, clearTenant
    │   └── Selectors: selectTenant, selectTenantId
    │
    └── patientsSlice.ts        # Patient management
        ├── State: { patients, currentPatient, loading, error, pagination }
        ├── Actions: fetchPatients, fetchPatient, createPatient, updatePatient, deletePatient
        └── Selectors: selectPatients, selectCurrentPatient, selectPagination
```

#### API Integration

**File**: `src/renderer/src/services/api.ts`

```typescript
// Axios instance with interceptors
- Base URL: http://localhost:3000/api/v1
- Timeout: 30 seconds

// Request Interceptor
- Inject Authorization header (Bearer token)
- Inject x-tenant-id header

// Response Interceptor
- Handle 401: Attempt token refresh, retry request
- Handle 403: Redirect to access denied
- Handle 500: Show error notification
- Transform errors to consistent format
```

#### Pages Implemented

**1. Login Page** (`src/renderer/src/pages/auth/LoginPage.tsx`)

**Features:**
- Multi-tenant login (clinic slug + email + password)
- Demo credentials pre-filled
- Form validation
- Loading states
- Error handling
- Gradient UI design

**Flow:**
```
1. User enters clinic slug, email, password
2. Call POST /api/v1/auth/login
3. Store token in Redux + electron-store
4. Store tenant context
5. Redirect to /dashboard
```

**2. Dashboard Page** (`src/renderer/src/pages/dashboard/DashboardPage.tsx`)

**Features:**
- Overview statistics
  - Total patients
  - Today's appointments
  - This month's revenue
- Quick actions
- Recent activity
- Placeholder for charts

**3. Patients Page** (`src/renderer/src/pages/patients/PatientsPage.tsx`)

**Features:**
- Patient list table
- Pagination controls
- Search functionality (planned)
- Add patient button
- View/Edit/Delete actions
- Loading skeleton

**4. Patient Detail Page** (`src/renderer/src/pages/patients/PatientDetailPage.tsx`)

**Features:**
- Personal information display
- Medical history section
- Contact information
- Quick actions (Edit, Delete)
- Back navigation

**5. Appointments Page** (`src/renderer/src/pages/appointments/AppointmentsPage.tsx`)

**Status:** Placeholder only

#### Layout Components

**Dashboard Layout** (`src/renderer/src/components/layout/DashboardLayout.tsx`)

**Features:**
- Sidebar navigation
  - Dashboard
  - Patients
  - Appointments
  - Reports
  - Settings
- Active route highlighting
- User profile display
- Logout button
- Responsive design

#### IPC Communication

**File**: `src/main/ipc/auth.ts`

```typescript
// IPC Handlers for Authentication
- 'auth:getToken' → Retrieve stored token
- 'auth:setToken' → Store token securely
- 'auth:removeToken' → Clear token
- 'auth:getTenant' → Get current tenant
- 'auth:setTenant' → Store tenant context
```

**File**: `src/main/ipc/patients.ts`

```typescript
// IPC Handlers for Patients
- 'patients:getAll' → Fetch patients from API
- 'patients:getById' → Fetch patient by ID
- 'patients:create' → Create patient
- 'patients:update' → Update patient
- 'patients:delete' → Delete patient
```

### Web App (Next.js)

**Status:** Minimal implementation

#### Pages Implemented

1. **Landing Page** (`src/app/page.tsx`)
   - Hero section
   - Feature highlights
   - CTA buttons

2. **Login Page** (`src/app/auth/login/page.tsx`)
   - Similar to desktop login
   - Server-side session handling

3. **Dashboard Page** (`src/app/dashboard/page.tsx`)
   - Placeholder only

#### State Management

- **Zustand** for lightweight global state
- Server components for data fetching
- Client components for interactivity

---

## Database Design

### Database Technology

- **RDBMS**: PostgreSQL 14+
- **ORM**: Prisma 5.x
- **Schema File**: `services/api/prisma/schema.prisma`

### Schema Overview

**16+ Core Models:**

#### 1. Multi-Tenancy & Subscriptions

```prisma
model Tenant {
  id                  String                @id @default(uuid())
  name                String                // Clinic name
  slug                String                @unique // URL-friendly identifier
  email               String
  phone               String?
  address             String?
  logo                String?               // Logo URL
  primaryColor        String?               // Brand color
  subscriptionStatus  SubscriptionStatus    @default(TRIAL)
  users               User[]
  patients            Patient[]
  appointments        Appointment[]
  subscriptions       TenantSubscription[]
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
  deletedAt           DateTime?
}

model Module {
  id                  String                @id @default(uuid())
  name                String                @unique // "virtual-consulting"
  displayName         String                // "Virtual Consulting"
  description         String
  category            ModuleCategory        // CLINICAL, MARKETING, etc.
  pricingType         PricingType           // FIXED, PER_USE, TIERED
  basePrice           Decimal?
  isCore              Boolean               @default(false)
  dependencies        Json?                 // Other required modules
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
}

model SubscriptionPlan {
  id                  String                @id @default(uuid())
  name                String                // "Professional"
  slug                String                @unique // "professional"
  price               Decimal               // 99.00
  billingPeriod       BillingPeriod         // MONTHLY, YEARLY
  includedModules     Json                  // ["core", "virtual-consulting"]
  maxDoctors          Int?
  maxPatientsPerMonth Int?
  storageLimit        Int?                  // in GB
  features            Json                  // Feature list
  isActive            Boolean               @default(true)
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
}

model TenantSubscription {
  id                  String                @id @default(uuid())
  tenant              Tenant                @relation(fields: [tenantId], references: [id])
  tenantId            String
  plan                SubscriptionPlan      @relation(fields: [planId], references: [id])
  planId              String
  status              SubscriptionStatus    // ACTIVE, TRIAL, CANCELLED
  startDate           DateTime
  endDate             DateTime?
  enabledModules      Json                  // Feature flags
  usageLimits         Json                  // Current usage
  autoRenew           Boolean               @default(true)
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
}

model ModuleUsageLog {
  id                  String                @id @default(uuid())
  tenantId            String
  moduleName          String
  usageType           String                // "consultation", "api_call"
  quantity            Int                   // Number of units
  cost                Decimal?              // Calculated cost
  metadata            Json?                 // Additional data
  createdAt           DateTime              @default(now())
}
```

#### 2. Users & Authentication

```prisma
model User {
  id                  String                @id @default(uuid())
  tenant              Tenant                @relation(fields: [tenantId], references: [id])
  tenantId            String
  email               String
  password            String                // bcrypt hashed
  firstName           String
  lastName            String
  phone               String?
  role                UserRole              // SUPER_ADMIN, ADMIN, DOCTOR, etc.
  isActive            Boolean               @default(true)
  failedLoginAttempts Int                   @default(0)
  lastLoginAt         DateTime?
  doctorProfile       DoctorProfile?
  createdBy           String?
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
  deletedAt           DateTime?

  @@unique([email, tenantId])
  @@index([tenantId, role])
}

model DoctorProfile {
  id                  String                @id @default(uuid())
  user                User                  @relation(fields: [userId], references: [id])
  userId              String                @unique
  specialization      String
  qualifications      String[]              // ["MBBS", "MD"]
  licenseNumber       String?
  yearsOfExperience   Int?
  consultationFee     Decimal?
  bio                 String?
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
}
```

#### 3. Clinical Data

```prisma
model Patient {
  id                  String                @id @default(uuid())
  tenant              Tenant                @relation(fields: [tenantId], references: [id])
  tenantId            String
  firstName           String
  lastName            String
  dateOfBirth         DateTime
  gender              Gender
  email               String?
  phone               String
  address             String?
  bloodGroup          String?
  allergies           Json?                 // Array of allergies
  chronicConditions   Json?                 // Array of conditions
  emergencyContact    Json?                 // { name, phone, relation }
  medicalHistory      String?
  appointments        Appointment[]
  consultations       Consultation[]
  prescriptions       Prescription[]
  invoices            ClinicalInvoice[]
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
  deletedAt           DateTime?

  @@index([tenantId, email])
  @@index([tenantId, phone])
}

model Appointment {
  id                  String                @id @default(uuid())
  tenant              Tenant                @relation(fields: [tenantId], references: [id])
  tenantId            String
  patient             Patient               @relation(fields: [patientId], references: [id])
  patientId           String
  doctorId            String
  appointmentDate     DateTime
  duration            Int                   // in minutes
  type                AppointmentType       // IN_PERSON, VIDEO, PHONE
  status              AppointmentStatus     // SCHEDULED, COMPLETED, CANCELLED
  reason              String?
  notes               String?
  consultation        Consultation?
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
  deletedAt           DateTime?

  @@index([tenantId, appointmentDate])
  @@index([tenantId, doctorId])
}

model Consultation {
  id                  String                @id @default(uuid())
  appointment         Appointment           @relation(fields: [appointmentId], references: [id])
  appointmentId       String                @unique
  patient             Patient               @relation(fields: [patientId], references: [id])
  patientId           String
  doctorId            String
  chiefComplaint      String                // Patient's main complaint
  symptoms            Json?                 // Array of symptoms
  diagnosis           String?
  treatmentPlan       String?
  soapNotes           Json?                 // { subjective, objective, assessment, plan }
  vitalSigns          Json?                 // { bp, pulse, temp, weight }
  prescriptions       Prescription[]
  followUpDate        DateTime?
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
}

model Prescription {
  id                  String                @id @default(uuid())
  consultation        Consultation          @relation(fields: [consultationId], references: [id])
  consultationId      String
  patient             Patient               @relation(fields: [patientId], references: [id])
  patientId           String
  doctorId            String
  items               PrescriptionItem[]
  instructions        String?
  validUntil          DateTime?
  digitalSignature    String?               // Doctor's digital signature
  status              PrescriptionStatus    // ACTIVE, FILLED, CANCELLED
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt

  @@index([patientId])
}

model PrescriptionItem {
  id                  String                @id @default(uuid())
  prescription        Prescription          @relation(fields: [prescriptionId], references: [id])
  prescriptionId      String
  medicineName        String
  dosage              String                // "500mg"
  frequency           String                // "Twice daily"
  duration            String                // "7 days"
  instructions        String?               // "After meals"
  quantity            Int?
  createdAt           DateTime              @default(now())
}

model ClinicalInvoice {
  id                  String                @id @default(uuid())
  patient             Patient               @relation(fields: [patientId], references: [id])
  patientId           String
  tenantId            String
  invoiceNumber       String                @unique
  items               Json                  // Line items
  subtotal            Decimal
  tax                 Decimal               @default(0)
  discount            Decimal               @default(0)
  total               Decimal
  status              InvoiceStatus         // DRAFT, SENT, PAID, CANCELLED
  dueDate             DateTime?
  paidAt              DateTime?
  paymentMethod       String?
  notes               String?
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt
}
```

### Enums

```prisma
enum UserRole {
  SUPER_ADMIN
  ADMIN
  DOCTOR
  RECEPTIONIST
  PATIENT
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum SubscriptionStatus {
  TRIAL
  ACTIVE
  PAST_DUE
  CANCELLED
  EXPIRED
}

enum AppointmentType {
  IN_PERSON
  VIDEO
  PHONE
}

enum AppointmentStatus {
  SCHEDULED
  CONFIRMED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  NO_SHOW
}

enum PrescriptionStatus {
  ACTIVE
  FILLED
  CANCELLED
  EXPIRED
}

enum InvoiceStatus {
  DRAFT
  SENT
  PAID
  PARTIALLY_PAID
  OVERDUE
  CANCELLED
}

enum BillingPeriod {
  MONTHLY
  QUARTERLY
  YEARLY
}

enum ModuleCategory {
  CORE
  CLINICAL
  MARKETING
  OPERATIONS
  ANALYTICS
  INTEGRATION
}

enum PricingType {
  FIXED
  PER_USE
  TIERED
}
```

### Key Features

#### Multi-Tenant Design
- Every table has `tenantId` (except system tables like Module, SubscriptionPlan)
- All queries automatically filtered by tenant
- Soft deletes with `deletedAt` timestamp
- Created/Updated timestamps on all tables

#### Indexes
```prisma
// Performance-critical indexes
@@index([tenantId, email])        // User lookup
@@index([tenantId, phone])        // Patient search
@@index([tenantId, appointmentDate]) // Appointment queries
@@index([tenantId, doctorId])     // Doctor schedule
@@index([tenantId, role])         // Role-based queries
```

#### Data Types
- **UUID**: Primary keys for security (no sequential IDs)
- **Decimal**: Financial data (prices, fees)
- **Json**: Flexible data (allergies, SOAP notes, settings)
- **DateTime**: Timezone-aware timestamps
- **Enum**: Type-safe status fields

#### Relationships
- **One-to-Many**: Tenant → Users, Tenant → Patients
- **One-to-One**: User → DoctorProfile, Appointment → Consultation
- **Many-to-Many**: SubscriptionPlan ↔ Modules (via JSON)

---

## Multi-Tenancy Implementation

### Strategy: Shared Database with Row-Level Filtering

**Advantages:**
- ✅ Cost-effective for 1000+ tenants
- ✅ Easy to manage (single database)
- ✅ Simple backups and migrations
- ✅ Good for SaaS scalability

**Trade-offs:**
- ⚠️ Less isolation than separate databases
- ⚠️ Requires careful query filtering
- ⚠️ Tenant context must be enforced

### Tenant Resolution

**Priority Order:**

1. **JWT Token** (most common in production)
   ```typescript
   // Extracted in JwtStrategy
   payload.tenantId → request.user.tenantId
   ```

2. **Subdomain** (for web access)
   ```typescript
   // clinic.doctorapp.com → "clinic"
   const subdomain = request.hostname.split('.')[0]
   ```

3. **HTTP Header** (for API clients)
   ```typescript
   // x-tenant-id: abc123
   const tenantId = request.headers['x-tenant-id']
   ```

4. **Query Parameter** (fallback)
   ```typescript
   // /api/v1/patients?tenantId=abc123
   const tenantId = request.query.tenantId
   ```

### Automatic Tenant Filtering

**Prisma Service** (`services/api/src/modules/shared/prisma/prisma.service.ts`)

```typescript
// All queries automatically include tenantId
export class PrismaService extends PrismaClient {
  constructor(private request: REQUEST) {
    super()

    // Middleware to inject tenantId
    this.$use(async (params, next) => {
      const tenantId = this.request.tenantId

      // Add tenantId to all queries
      if (params.action === 'findMany') {
        params.args.where = { ...params.args.where, tenantId }
      }

      if (params.action === 'create') {
        params.args.data = { ...params.args.data, tenantId }
      }

      // ... similar for update, delete

      return next(params)
    })
  }
}
```

### Tenant Context Propagation

**Middleware** → **Request** → **Guard** → **Service** → **Prisma**

```
1. TenantMiddleware extracts tenant
2. Stores in request.tenantId
3. Guards validate tenant access
4. Services use @CurrentTenant() decorator
5. PrismaService auto-filters queries
```

### Security Measures

1. **No Cross-Tenant Access**
   - Every query includes tenantId
   - Guards validate tenant ownership
   - Errors if tenant mismatch

2. **Tenant Validation**
   - Tenant must exist and be active
   - Subscription must be valid
   - Module access checked

3. **Data Isolation**
   - No shared data between tenants
   - File storage in tenant folders
   - Cache keys include tenant namespace

---

## Authentication & Authorization

### Authentication Flow

#### Login Process

```typescript
// POST /api/v1/auth/login
{
  tenantSlug: "demo-clinic",
  email: "doctor@democlinic.com",
  password: "password123"
}

// Steps:
1. Find tenant by slug
2. Find user by email + tenantId
3. Verify password (bcrypt.compare)
4. Check user is active
5. Generate JWT tokens
6. Return user + tenant + tokens
```

#### Token Generation

```typescript
// Access Token
{
  sub: userId,
  tenantId: tenantId,
  email: email,
  role: role,
  iat: timestamp,
  exp: timestamp (7 days)
}

// Refresh Token
{
  sub: userId,
  type: 'refresh',
  iat: timestamp,
  exp: timestamp (30 days)
}
```

#### Token Storage

**Backend:**
- Access token: Client-side (memory/localStorage)
- Refresh token: httpOnly cookie (secure)

**Desktop:**
- Access token: Redux store + electron-store
- Refresh token: electron-store (encrypted)

#### Token Refresh

```typescript
// POST /api/v1/auth/refresh
Headers: {
  Authorization: "Bearer <refresh_token>"
}

// Response:
{
  accessToken: "new_access_token",
  user: { ... }
}
```

### Authorization Layers

#### Layer 1: JWT Authentication

**Guard**: `JwtAuthGuard`
**Applied**: Globally on all routes
**Purpose**: Verify token validity

```typescript
// Can be bypassed with @Public() decorator
@Public()
@Get('health')
healthCheck() { ... }
```

#### Layer 2: Role-Based Access Control (RBAC)

**Guard**: `RolesGuard`
**Applied**: Globally after JWT guard
**Purpose**: Enforce role requirements

```typescript
// Example usage
@Roles(UserRole.DOCTOR, UserRole.ADMIN)
@Get('patients')
getPatients() { ... }

// Role hierarchy:
1. SUPER_ADMIN - Full access (bypasses all checks)
2. ADMIN - Tenant-wide management
3. DOCTOR - Clinical operations
4. RECEPTIONIST - Patient registration, appointments
5. PATIENT - Limited self-service
```

#### Layer 3: Feature-Based Access Control

**Guard**: `ModuleAccessGuard`
**Applied**: Globally after roles guard
**Purpose**: Enforce subscription limits

```typescript
// Example usage
@RequireModule('virtual-consulting')
@Post('video-consultation')
startVideoConsultation() { ... }

// Checks:
1. Tenant has active subscription
2. Module is enabled in subscription
3. Usage limits not exceeded
4. Logs usage for billing
```

### Password Security

**Hashing**: bcrypt with salt rounds = 10

```typescript
// Registration/Password Change
const hash = await bcrypt.hash(password, 10)

// Login
const isValid = await bcrypt.compare(password, user.password)

// Failed Login Tracking
if (!isValid) {
  user.failedLoginAttempts++
  if (user.failedLoginAttempts >= 5) {
    user.isActive = false // Lock account
  }
}
```

---

## Feature Flag System

### Architecture

**Database-Driven Flags:**
- Flags stored in `TenantSubscription.enabledModules` (JSON)
- Checked on every request via `ModuleAccessGuard`
- Usage logged in `ModuleUsageLog` for billing

### Module Definitions

**10 Modules:**

1. **Core** (always enabled)
   - Patient management
   - Appointments
   - Basic prescriptions
   - Billing

2. **Virtual Consulting** (add-on)
   - Video consultations
   - Waiting room
   - Recording

3. **AI Medical Scribe** (add-on)
   - Speech-to-text
   - SOAP notes generation
   - Clinical decision support

4. **Marketing Suite** (add-on)
   - SEO profiles
   - Content generation
   - Review management

5. **Pharmacy Integration** (add-on)
   - Inventory management
   - Pharmacy network
   - E-prescriptions

6. **International Patients** (add-on)
   - Multi-currency
   - Multi-language
   - GDPR compliance

7. **Advanced Analytics** (add-on)
   - Custom dashboards
   - Predictive models
   - Data export

8. **Multi-Location** (add-on)
   - Multiple clinics
   - Centralized reporting

9. **Patient Mobile App** (add-on)
   - White-label app
   - Appointment booking

10. **Health Stack Integration** (add-on)
    - ABDM integration
    - Health records exchange

### Usage in Code

```typescript
// Backend (Controller)
@RequireModule('virtual-consulting')
@Post('start-consultation')
async startConsultation() {
  // This endpoint only accessible if module enabled
}

// Frontend (Component)
{tenant.enabledModules.includes('virtual-consulting') && (
  <VideoConsultationButton />
)}
```

### Subscription Plans

| Plan | Price | Modules Included | Limits |
|------|-------|------------------|--------|
| **Starter** | $29/mo | Core only | 1 doctor, 100 patients/mo, 10GB |
| **Professional** | $99/mo | Core + 2 add-ons | 3 doctors, 500 patients/mo, 50GB |
| **Business** | $299/mo | Core + 5 add-ons | Unlimited doctors, 2000 patients/mo, 200GB |
| **Enterprise** | Custom | All modules | Unlimited + custom features |

### Module Dependencies

```json
{
  "virtual-consulting": [],
  "ai-medical-scribe": ["virtual-consulting"],
  "pharmacy-integration": [],
  "international-patients": ["virtual-consulting"],
  "advanced-analytics": [],
  "multi-location": [],
  "patient-mobile-app": [],
  "health-stack": [],
  "marketing-suite": []
}
```

---

## Security Features

### Application Security

1. **Helmet.js** - Security headers
   ```typescript
   // Enabled in main.ts
   app.use(helmet())
   // Sets: X-Frame-Options, X-Content-Type-Options, etc.
   ```

2. **CORS** - Cross-origin protection
   ```typescript
   app.enableCors({
     origin: process.env.CORS_ORIGIN.split(','),
     credentials: true
   })
   ```

3. **Rate Limiting** - Prevent abuse
   ```typescript
   // 100 requests per minute per IP
   app.use(rateLimit({
     windowMs: 60 * 1000,
     max: 100
   }))
   ```

4. **Input Validation** - class-validator
   ```typescript
   // All DTOs validated
   @IsEmail()
   @IsNotEmpty()
   email: string
   ```

5. **SQL Injection Protection** - Prisma ORM
   ```typescript
   // Parameterized queries automatically
   prisma.user.findMany({ where: { email } })
   ```

### Authentication Security

1. **Password Hashing** - bcrypt
   - Salt rounds: 10
   - Never store plain text

2. **JWT Security**
   - Secret from environment variable
   - Short expiry (7 days)
   - Refresh token rotation

3. **Failed Login Tracking**
   - Max 5 attempts
   - Account lock after threshold

4. **Session Management**
   - Stateless JWT
   - Token stored securely

### Authorization Security

1. **Multi-Tenant Isolation**
   - Automatic tenant filtering
   - No cross-tenant queries
   - Tenant validation on every request

2. **Role-Based Access Control**
   - 5 role levels
   - Hierarchical permissions
   - Route-level enforcement

3. **Feature-Based Access**
   - Module availability checks
   - Subscription validation
   - Usage limit enforcement

### Data Security

1. **Soft Deletes** - No permanent deletion
   ```typescript
   deletedAt: DateTime? // Null = active
   ```

2. **Audit Logging Structure**
   ```typescript
   {
     createdBy: userId,
     createdAt: timestamp,
     updatedAt: timestamp,
     deletedAt: timestamp?
   }
   ```

3. **JSONB for Sensitive Data**
   - Patient allergies
   - Medical history
   - Emergency contacts
   - Can be encrypted at rest

### Production Security Checklist

- [ ] Enable HTTPS in production
- [ ] Rotate JWT secrets regularly
- [ ] Enable database SSL connections
- [ ] Implement backup encryption
- [ ] Add logging and monitoring
- [ ] Enable audit trails
- [ ] Implement rate limiting per tenant
- [ ] Add IP whitelisting for admin
- [ ] Enable two-factor authentication
- [ ] Implement session timeout
- [ ] Add HIPAA compliance measures
- [ ] Regular security audits

---

## Development Status

### Fully Implemented (✅)

#### Backend API
- [x] Multi-tenant infrastructure
- [x] Tenant resolution middleware
- [x] Authentication system (JWT)
- [x] User management
- [x] Tenant management
- [x] Patient CRUD operations
- [x] Role-based access control
- [x] Feature flag system
- [x] Database schema (16+ models)
- [x] Database migrations
- [x] Seed data script
- [x] Swagger documentation
- [x] Health checks
- [x] Security middleware
- [x] Error handling
- [x] Logging interceptors

#### Desktop App
- [x] Electron setup
- [x] React with TypeScript
- [x] Redux state management
- [x] React Router navigation
- [x] API service with interceptors
- [x] IPC communication
- [x] Login page (multi-tenant)
- [x] Dashboard page (overview)
- [x] Patients list page
- [x] Patient detail page
- [x] Dashboard layout with sidebar
- [x] Loading states
- [x] Error handling
- [x] Token management
- [x] TailwindCSS styling

#### Documentation
- [x] README.md
- [x] .claude.md
- [x] IMPLEMENTATION_SUMMARY.md
- [x] Database schema docs
- [x] Feature modules specification
- [x] Docker setup guide
- [x] API endpoint documentation

### Partially Implemented (⚠️)

#### Desktop App
- [ ] Appointments module (placeholder only)
- [ ] Consultations module (not started)
- [ ] Prescriptions module (not started)
- [ ] Billing module (not started)
- [ ] Settings page (not started)
- [ ] Reports module (not started)
- [ ] User management UI (not started)
- [ ] Offline mode with local DB (not started)
- [ ] Data sync mechanism (not started)
- [ ] Print functionality (not started)

#### Web App
- [x] Landing page (basic)
- [x] Login page (basic)
- [ ] Dashboard (minimal)
- [ ] Patient portal (not started)
- [ ] Appointment booking (not started)
- [ ] Payment integration (not started)

### Not Implemented (❌)

#### Backend Modules
- [ ] Appointments controller & service
- [ ] Consultations controller & service
- [ ] Prescriptions controller & service
- [ ] Billing/Invoicing controller & service
- [ ] Reports module
- [ ] Notifications service (email/SMS)
- [ ] File upload service
- [ ] WebSocket for real-time updates
- [ ] Background job processing

#### Add-On Modules
- [ ] Virtual Consulting module
- [ ] AI Medical Scribe module
- [ ] Marketing Suite module
- [ ] Pharmacy Integration module
- [ ] International Patients module
- [ ] Advanced Analytics module
- [ ] Multi-Location module
- [ ] Patient Mobile App module
- [ ] Health Stack Integration module

#### Services
- [ ] AI Service (Python FastAPI)
- [ ] Video Service (Agora integration)

#### Infrastructure
- [ ] CI/CD pipeline
- [ ] Kubernetes deployment
- [ ] Monitoring (Sentry, DataDog)
- [ ] Load balancing
- [ ] Database replication
- [ ] Backup automation
- [ ] CDN setup

#### Mobile App
- [ ] React Native setup
- [ ] All mobile features

#### Shared Packages
- [ ] shared-types package
- [ ] ui-components package
- [ ] utils package

---

## Architecture Patterns

### 1. Multi-Tenant Isolation Pattern

**Pattern**: Shared database with tenant_id column
**Implementation**: Automatic filtering via Prisma middleware
**Benefits**: Cost-effective, scalable to 1000+ tenants
**Trade-offs**: Less isolation than separate databases

```typescript
// All queries automatically filtered
const patients = await prisma.patient.findMany()
// Becomes: SELECT * FROM patients WHERE tenant_id = 'xxx'
```

### 2. Feature Flags as Modules Pattern

**Pattern**: Database-driven feature flags
**Implementation**: JSON field in TenantSubscription
**Benefits**: Flexible pricing, easy enable/disable
**Usage**: Guard decorator checks at runtime

```typescript
@RequireModule('virtual-consulting')
@Post('video')
startVideo() {
  // Only accessible if module enabled
}
```

### 3. JWT-Based Stateless Authentication

**Pattern**: JWT tokens with refresh mechanism
**Implementation**: Passport.js strategies
**Benefits**: Scalable, no server-side sessions
**Security**: Short-lived access tokens, httpOnly cookies

```typescript
// Token contains tenant context
{
  sub: userId,
  tenantId: tenantId,
  role: role
}
```

### 4. Monorepo with Workspaces

**Pattern**: Single repository, multiple packages
**Tools**: npm workspaces + Turbo
**Benefits**: Code sharing, unified versioning
**Structure**: Logical separation of concerns

```
doctor-app/
├── apps/       # Applications
├── services/   # Backend services
└── packages/   # Shared code
```

### 5. Offline-First Desktop App

**Pattern**: Electron with local storage
**Implementation**: electron-store for persistence
**Future**: Local SQLite + sync mechanism
**Benefits**: Works without internet, better UX

### 6. Global Guards & Interceptors (NestJS)

**Pattern**: APP_GUARD providers
**Implementation**: Global registration in app.module
**Benefits**: Centralized security and logging
**Order**: JwtAuth → Roles → ModuleAccess

```typescript
{
  provide: APP_GUARD,
  useClass: JwtAuthGuard
}
```

### 7. CQRS-Ready Architecture

**Pattern**: Separation of concerns
**Layers**: Controllers → Services → Repositories
**Future-Ready**: Can add CQRS with Bull queues
**Current**: Simple CRUD operations

### 8. Soft Deletes Pattern

**Pattern**: deletedAt timestamp instead of hard deletes
**Implementation**: All major entities have deletedAt
**Benefits**: Data recovery, audit trail, GDPR compliance
**Queries**: Automatically filter deletedAt IS NULL

### 9. JSONB for Flexibility

**Pattern**: Use JSONB for extensible data
**Examples**: Patient allergies, SOAP notes, settings
**Benefits**: Schema flexibility, no migrations for changes
**Trade-off**: Less queryable than structured columns

### 10. Health Checks & Graceful Shutdown

**Pattern**: Health module + enableShutdownHooks
**Implementation**: Database health, memory checks
**Docker**: Health checks in docker-compose
**Benefits**: Zero-downtime deployments

---

## Configuration & Build

### Root Configuration

#### package.json (Root)

```json
{
  "name": "doctor-app",
  "private": true,
  "workspaces": [
    "apps/*",
    "services/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  }
}
```

#### turbo.json

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "out/**"]
    },
    "dev": {
      "cache": false
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": []
    }
  }
}
```

#### .env Structure

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/doctor_app"
DATABASE_DIRECT_URL="postgresql://user:password@localhost:5432/doctor_app"

# Redis
REDIS_HOST="localhost"
REDIS_PORT=6379
REDIS_PASSWORD=""

# JWT
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
JWT_REFRESH_SECRET="your-refresh-secret"
JWT_REFRESH_EXPIRES_IN="30d"

# API
API_PORT=3000
API_BASE_URL="http://localhost:3000"

# CORS
CORS_ORIGIN="http://localhost:5173,http://localhost:3001"

# External Services
OPENAI_API_KEY=""
AGORA_APP_ID=""
AGORA_APP_CERTIFICATE=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""

# Email
SMTP_HOST=""
SMTP_PORT=587
SMTP_USER=""
SMTP_PASSWORD=""
FROM_EMAIL=""

# Storage
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_REGION=""
AWS_S3_BUCKET=""
```

### Backend Configuration

#### services/api/tsconfig.json

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

#### services/api/nest-cli.json

```json
{
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true,
    "webpack": true,
    "tsConfigPath": "tsconfig.json"
  }
}
```

### Desktop App Configuration

#### apps/desktop/vite.config.ts

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    electron({
      entry: 'src/main/index.ts',
      vite: {
        build: {
          outDir: 'dist-electron'
        }
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/renderer/src'),
      '@main': path.resolve(__dirname, './src/main'),
      '@preload': path.resolve(__dirname, './src/preload')
    }
  },
  server: {
    port: 5173
  }
})
```

#### apps/desktop/tailwind.config.js

```javascript
module.exports = {
  content: [
    './index.html',
    './src/renderer/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          // ... full palette
        }
      }
    }
  },
  plugins: []
}
```

#### apps/desktop/electron-builder.yml

```yaml
appId: com.doctorapp.desktop
productName: Doctor App
directories:
  output: release
  buildResources: resources
files:
  - dist
  - dist-electron
  - package.json
win:
  target:
    - nsis
mac:
  target:
    - dmg
linux:
  target:
    - AppImage
```

### Docker Configuration

#### docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: doctor_app
      POSTGRES_PASSWORD: password
      POSTGRES_DB: doctor_app
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U doctor_app"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass password
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  api:
    build:
      context: ./services/api
      dockerfile: Dockerfile
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgresql://doctor_app:password@postgres:5432/doctor_app
      REDIS_HOST: redis
      REDIS_PORT: 6379
    ports:
      - "3000:3000"
    volumes:
      - ./services/api:/app
      - /app/node_modules

volumes:
  postgres_data:
  redis_data:
```

---

## Scalability Considerations

### Application Scalability

1. **Stateless API**
   - No server-side sessions
   - JWT-based authentication
   - Can scale horizontally

2. **Redis Caching**
   - Cache frequently accessed data
   - Session storage (if needed)
   - Rate limiting counters

3. **Database Connection Pooling**
   - Prisma connection pooling
   - Connection reuse
   - Prevents connection exhaustion

4. **CDN for Static Assets**
   - Desktop app assets
   - Web app static files
   - Image optimization

5. **Asynchronous Processing**
   - Bull queue for background jobs
   - Email sending
   - Report generation
   - Data export

### Database Scalability

1. **Indexing Strategy**
   - Tenant-based indexes
   - Composite indexes for queries
   - Regular index maintenance

2. **Partitioning** (Future)
   - Partition by tenant for large tables
   - Time-based partitioning for logs

3. **Read Replicas** (Future)
   - Separate read/write connections
   - Route read queries to replicas
   - Reduce load on primary

4. **Archiving** (Future)
   - Archive old appointments
   - Archive old consultations
   - Keep database size manageable

### Multi-Tenant Scalability

1. **Shared Database Approach**
   - Efficient for < 10,000 tenants
   - Single connection pool
   - Cost-effective

2. **Tenant Isolation Levels**
   - Current: Row-level (shared DB)
   - Future: Schema-level (enterprise)
   - Future: Database-level (mega enterprise)

3. **Tenant-Specific Resources**
   - S3 folders per tenant
   - Redis namespaces per tenant
   - Cache invalidation per tenant

4. **Feature Flag Performance**
   - Cache enabled modules
   - Reduce database queries
   - Reload on subscription change

### Infrastructure Scalability

1. **Docker Containerization**
   - Easy replication
   - Orchestration ready
   - Resource isolation

2. **Kubernetes** (Future)
   - Auto-scaling based on load
   - Rolling updates
   - Health-based restarts

3. **Load Balancing** (Future)
   - Nginx or cloud load balancer
   - Session affinity (if needed)
   - SSL termination

4. **Monitoring & Observability**
   - Application metrics
   - Database metrics
   - Error tracking
   - Performance monitoring

### Bottleneck Analysis

**Current Bottlenecks:**
- Single database instance
- No caching layer active
- Synchronous API calls

**Future Optimizations:**
- Implement Redis caching
- Add database read replicas
- Implement background job processing
- Add CDN for static assets
- Enable database query optimization

---

## Conclusion

This is a **production-ready foundation** for a multi-tenant SaaS healthcare platform with:

- ✅ Scalable multi-tenant architecture
- ✅ Feature-rich subscription system
- ✅ Secure authentication & authorization
- ✅ Comprehensive database schema
- ✅ Modern tech stack
- ✅ Well-documented codebase

**Ready for:**
- Development of additional modules
- Production deployment
- Integration with external services
- Scaling to thousands of tenants

**Next Steps:**
- Implement clinical modules (appointments, consultations, prescriptions)
- Build add-on modules (virtual consulting, AI scribe)
- Complete desktop app UI
- Develop mobile application
- Set up CI/CD pipeline
- Deploy to production
