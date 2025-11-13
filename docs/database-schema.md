# Database Schema - Multi-Tenant SaaS Platform

**Version:** 1.0
**Last Updated:** 2025-11-06
**Database:** PostgreSQL 14+

## Table of Contents

1. [Schema Overview](#schema-overview)
2. [Multi-Tenancy Strategy](#multi-tenancy-strategy)
3. [Core Tables](#core-tables)
4. [Feature Flag Tables](#feature-flag-tables)
5. [Subscription & Billing Tables](#subscription--billing-tables)
6. [Core Module Tables](#core-module-tables)
7. [Indexes & Performance](#indexes--performance)
8. [Security & RLS](#security--rls)
9. [Data Retention & Archival](#data-retention--archival)

---

## Schema Overview

### Database Architecture

```
PostgreSQL Database
├── public schema (shared system tables)
│   ├── tenants
│   ├── subscriptions
│   ├── feature_flags
│   └── modules
│
├── Tenant-specific data (Row-Level Security)
│   ├── users
│   ├── patients
│   ├── appointments
│   ├── prescriptions
│   └── ... (all tenant data)
│
└── audit schema (audit logs)
    ├── audit_logs
    └── data_access_logs
```

### Design Principles

1. **Single Database, Shared Schema** with tenant_id isolation
2. **Row-Level Security (RLS)** for tenant data isolation
3. **Feature Flags** for module access control
4. **Audit Everything** sensitive operations
5. **Soft Deletes** for all entity deletions
6. **UUID Primary Keys** for all tables
7. **Timestamps** (created_at, updated_at) on all tables
8. **JSONB** for flexible metadata and settings

---

## Multi-Tenancy Strategy

### Tenant Isolation

**Every table with tenant data MUST include:**
```sql
tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE
```

**Row-Level Security Policy Example:**
```sql
-- Enable RLS on table
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their tenant's data
CREATE POLICY tenant_isolation_policy ON patients
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- Policy for service role (bypass RLS)
CREATE POLICY service_role_policy ON patients
  TO service_role
  USING (true);
```

### Setting Tenant Context

**Application sets tenant context at connection start:**
```sql
-- Set current tenant for this session
SET app.current_tenant_id = 'tenant-uuid-here';
```

**Middleware ensures tenant context:**
```typescript
// Express/NestJS middleware
app.use(async (req, res, next) => {
  const tenantId = extractTenantFromRequest(req); // from JWT or subdomain
  await db.query(`SET app.current_tenant_id = '${tenantId}'`);
  next();
});
```

---

## Core Tables

### 1. Tenants Table

```sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Basic Info
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL, -- for subdomain: slug.doctorapp.com
  subdomain VARCHAR(100) UNIQUE,
  custom_domain VARCHAR(255) UNIQUE,

  -- Contact
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'IN',
  pincode VARCHAR(20),

  -- Branding
  logo_url VARCHAR(500),
  primary_color VARCHAR(7), -- hex color
  secondary_color VARCHAR(7),

  -- Status
  status VARCHAR(50) NOT NULL DEFAULT 'active',
    -- active, trial, suspended, cancelled, deleted
  trial_ends_at TIMESTAMP,
  subscription_expires_at TIMESTAMP,

  -- Settings
  settings JSONB DEFAULT '{}',
    /* Example:
    {
      "timezone": "Asia/Kolkata",
      "date_format": "DD/MM/YYYY",
      "currency": "INR",
      "language": "en",
      "working_hours": {
        "monday": {"start": "09:00", "end": "18:00"},
        ...
      }
    }
    */

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP, -- soft delete

  -- Indexes
  CONSTRAINT valid_status CHECK (status IN ('active', 'trial', 'suspended', 'cancelled', 'deleted'))
);

-- Indexes
CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_subdomain ON tenants(subdomain) WHERE subdomain IS NOT NULL;
CREATE INDEX idx_tenants_status ON tenants(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tenants_custom_domain ON tenants(custom_domain) WHERE custom_domain IS NOT NULL;

-- Trigger for updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## Feature Flag Tables

### 2. Modules Table (System-wide)

```sql
CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Module Info
  name VARCHAR(100) UNIQUE NOT NULL, -- virtual-consulting, ai-scribe, etc.
  display_name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100), -- telemedicine, ai, marketing, etc.

  -- Module Config
  is_active BOOLEAN DEFAULT true, -- can module be activated?
  requires_setup BOOLEAN DEFAULT false,
  dependencies JSONB DEFAULT '[]', -- ["appointments", "patients"]

  -- Pricing
  pricing_model VARCHAR(50), -- fixed, usage_based, hybrid, transaction_fee
  base_price DECIMAL(10,2), -- monthly base price
  usage_price DECIMAL(10,4), -- per-unit price

  -- Features included in module
  features JSONB DEFAULT '[]',
    /* Example:
    [
      {"name": "video_calls", "description": "HD video consultations"},
      {"name": "screen_sharing", "description": "Share screen during call"}
    ]
    */

  -- Metadata
  icon VARCHAR(100), -- emoji or icon name
  priority INTEGER DEFAULT 0, -- for ordering in UI
  documentation_url VARCHAR(500),

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO modules (name, display_name, category, pricing_model, base_price) VALUES
('core', 'Core Features', 'core', 'fixed', 0.00),
('virtual-consulting', 'Virtual Consulting', 'telemedicine', 'hybrid', 99.00),
('ai-scribe', 'AI Medical Scribe', 'ai', 'usage_based', 99.00),
('marketing', 'Marketing Suite', 'growth', 'fixed', 99.00),
('pharmacy', 'Pharmacy Integration', 'clinical', 'hybrid', 99.00),
('international', 'International Patients', 'global', 'fixed', 99.00),
('analytics', 'Advanced Analytics', 'business_intelligence', 'fixed', 99.00),
('multi-location', 'Multi-Location', 'enterprise', 'per_location', 49.00),
('mobile-access', 'Patient Mobile App', 'patient_engagement', 'fixed', 199.00),
('health-stack', 'Health Stack Integration', 'compliance', 'fixed', 99.00);
```

### 3. Subscription Plans Table

```sql
CREATE TABLE subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Plan Info
  name VARCHAR(100) UNIQUE NOT NULL, -- starter, professional, business, enterprise
  display_name VARCHAR(255) NOT NULL,
  description TEXT,

  -- Pricing
  price_monthly DECIMAL(10,2) NOT NULL,
  price_annual DECIMAL(10,2), -- discounted annual price
  currency VARCHAR(3) DEFAULT 'USD',

  -- Limits
  limits JSONB NOT NULL,
    /* Example:
    {
      "doctors": 1,
      "locations": 1,
      "patients_per_month": 100,
      "storage_gb": 10,
      "staff_users": 2
    }
    */

  -- Included Modules
  included_modules JSONB DEFAULT '[]', -- ["core"]
  available_addons JSONB DEFAULT '[]', -- modules that can be added

  -- Features
  features JSONB DEFAULT '[]',

  -- Status
  is_active BOOLEAN DEFAULT true,
  is_public BOOLEAN DEFAULT true, -- show in public pricing page

  -- Ordering
  sort_order INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO subscription_plans (name, display_name, price_monthly, price_annual, limits, included_modules) VALUES
('starter', 'Starter', 29.00, 290.00,
  '{"doctors": 1, "locations": 1, "patients_per_month": 100, "storage_gb": 10, "staff_users": 2}'::jsonb,
  '["core"]'::jsonb),
('professional', 'Professional', 99.00, 990.00,
  '{"doctors": 3, "locations": 1, "patients_per_month": 500, "storage_gb": 50, "staff_users": 5}'::jsonb,
  '["core"]'::jsonb),
('business', 'Business', 299.00, 2990.00,
  '{"doctors": -1, "locations": 1, "patients_per_month": 2000, "storage_gb": 200, "staff_users": 20}'::jsonb,
  '["core"]'::jsonb),
('enterprise', 'Enterprise', 0.00, 0.00, -- custom pricing
  '{"doctors": -1, "locations": -1, "patients_per_month": -1, "storage_gb": -1, "staff_users": -1}'::jsonb,
  '["core", "virtual-consulting", "ai-scribe", "marketing", "pharmacy", "international", "analytics"]'::jsonb);
```

### 4. Tenant Subscriptions Table

```sql
CREATE TABLE tenant_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id),

  -- Status
  status VARCHAR(50) NOT NULL DEFAULT 'active',
    -- trial, active, past_due, cancelled, expired

  -- Billing
  billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly', -- monthly, annual
  current_period_start DATE NOT NULL,
  current_period_end DATE NOT NULL,

  -- Trial
  is_trial BOOLEAN DEFAULT false,
  trial_ends_at TIMESTAMP,

  -- Enabled Modules (base plan + addons)
  enabled_modules JSONB DEFAULT '["core"]',
    /* Example:
    {
      "core": {"enabled": true, "enabled_at": "2024-01-01"},
      "virtual-consulting": {"enabled": true, "enabled_at": "2024-02-01", "plan": "pro"},
      "ai-scribe": {"enabled": false}
    }
    */

  -- Usage Limits
  limits JSONB NOT NULL,
  current_usage JSONB DEFAULT '{}',
    /* Example:
    {
      "doctors": 2,
      "patients_this_month": 45,
      "storage_used_gb": 3.5,
      "ai_consultations_this_month": 20
    }
    */

  -- Pricing
  monthly_amount DECIMAL(10,2) NOT NULL,
  addon_amount DECIMAL(10,2) DEFAULT 0.00,
  total_amount DECIMAL(10,2) GENERATED ALWAYS AS (monthly_amount + addon_amount) STORED,

  -- Payment
  payment_method_id VARCHAR(255), -- Stripe payment method ID
  last_payment_at TIMESTAMP,
  next_payment_at TIMESTAMP,

  -- Cancellation
  cancelled_at TIMESTAMP,
  cancellation_reason TEXT,
  cancel_at_period_end BOOLEAN DEFAULT false,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT valid_status CHECK (status IN ('trial', 'active', 'past_due', 'cancelled', 'expired')),
  CONSTRAINT valid_billing_cycle CHECK (billing_cycle IN ('monthly', 'annual'))
);

-- Indexes
CREATE UNIQUE INDEX idx_tenant_subscriptions_active ON tenant_subscriptions(tenant_id)
  WHERE status IN ('trial', 'active', 'past_due');
CREATE INDEX idx_subscriptions_status ON tenant_subscriptions(status);
CREATE INDEX idx_subscriptions_next_payment ON tenant_subscriptions(next_payment_at)
  WHERE status = 'active';
```

### 5. Module Usage Logs (for billing)

```sql
CREATE TABLE module_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  module_name VARCHAR(100) NOT NULL,

  -- Usage Info
  usage_type VARCHAR(100) NOT NULL,
    -- api_call, consultation_minute, transcription_minute,
    -- storage_mb, email_sent, sms_sent, etc.
  usage_count INTEGER NOT NULL DEFAULT 1,
  usage_amount DECIMAL(10,4), -- cost in USD

  -- Context
  user_id UUID, -- who triggered this usage
  entity_type VARCHAR(100), -- appointment, prescription, etc.
  entity_id UUID,

  -- Metadata
  metadata JSONB DEFAULT '{}',
    /* Example:
    {
      "consultation_id": "uuid",
      "duration_minutes": 15,
      "quality": "HD"
    }
    */

  -- Timestamps
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- Billing
  billed BOOLEAN DEFAULT false,
  billing_period DATE, -- YYYY-MM-01
  invoice_id UUID
);

-- Indexes for billing queries
CREATE INDEX idx_usage_logs_tenant_period ON module_usage_logs(tenant_id, billing_period)
  WHERE NOT billed;
CREATE INDEX idx_usage_logs_module ON module_usage_logs(tenant_id, module_name, billing_period);
CREATE INDEX idx_usage_logs_recorded_at ON module_usage_logs(recorded_at);

-- Partitioning by month for performance
CREATE TABLE module_usage_logs_y2025m01 PARTITION OF module_usage_logs
  FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
-- ... create partitions for each month
```

---

## Subscription & Billing Tables

### 6. Invoices Table

```sql
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES tenant_subscriptions(id),

  -- Invoice Details
  invoice_number VARCHAR(50) UNIQUE NOT NULL, -- INV-2025-00001
  billing_period_start DATE NOT NULL,
  billing_period_end DATE NOT NULL,

  -- Amounts
  subtotal DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) DEFAULT 0.00,
  discount_amount DECIMAL(10,2) DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL,
  amount_paid DECIMAL(10,2) DEFAULT 0.00,
  amount_due DECIMAL(10,2) GENERATED ALWAYS AS (total_amount - amount_paid) STORED,

  -- Currency
  currency VARCHAR(3) DEFAULT 'USD',

  -- Status
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
    -- draft, sent, paid, past_due, void

  -- Payment
  payment_method VARCHAR(50), -- stripe, paypal, wire_transfer
  paid_at TIMESTAMP,
  due_date DATE NOT NULL,

  -- Stripe
  stripe_invoice_id VARCHAR(255),
  stripe_charge_id VARCHAR(255),

  -- PDF
  pdf_url VARCHAR(500),

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT valid_invoice_status CHECK (status IN ('draft', 'sent', 'paid', 'past_due', 'void'))
);

CREATE INDEX idx_invoices_tenant ON invoices(tenant_id, created_at DESC);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date) WHERE status IN ('sent', 'past_due');
```

### 7. Invoice Line Items

```sql
CREATE TABLE invoice_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,

  -- Item Details
  description TEXT NOT NULL,
  item_type VARCHAR(50) NOT NULL, -- subscription, addon, usage, one_time
  module_name VARCHAR(100),

  -- Pricing
  quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  amount DECIMAL(10,2) NOT NULL, -- quantity * unit_price

  -- Tax
  tax_rate DECIMAL(5,2) DEFAULT 0.00,
  tax_amount DECIMAL(10,2) DEFAULT 0.00,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_invoice_items ON invoice_line_items(invoice_id);
```

---

## Core Module Tables

### 8. Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Tenant (multi-tenant)
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Basic Info
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  full_name VARCHAR(255) GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,

  -- Contact
  phone VARCHAR(50),
  phone_verified BOOLEAN DEFAULT false,

  -- Role
  role VARCHAR(50) NOT NULL, -- super_admin, admin, doctor, receptionist, patient

  -- Status
  status VARCHAR(50) DEFAULT 'active', -- active, inactive, suspended
  email_verified BOOLEAN DEFAULT false,
  email_verified_at TIMESTAMP,

  -- Profile
  avatar_url VARCHAR(500),
  date_of_birth DATE,
  gender VARCHAR(20),

  -- Security
  two_factor_enabled BOOLEAN DEFAULT false,
  two_factor_secret VARCHAR(255),
  last_login_at TIMESTAMP,
  last_login_ip INET,
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP,

  -- Password Reset
  reset_token VARCHAR(255),
  reset_token_expires TIMESTAMP,

  -- Metadata
  metadata JSONB DEFAULT '{}',
  preferences JSONB DEFAULT '{}',
    /* Example:
    {
      "language": "en",
      "timezone": "Asia/Kolkata",
      "notifications": {
        "email": true,
        "sms": false
      }
    }
    */

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,

  CONSTRAINT valid_role CHECK (role IN ('super_admin', 'admin', 'doctor', 'receptionist', 'patient')),
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive', 'suspended'))
);

-- Indexes
CREATE UNIQUE INDEX idx_users_email_tenant ON users(email, tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_tenant ON users(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(tenant_id, role) WHERE deleted_at IS NULL;

-- Row-Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON users
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 9. Doctor Profiles

```sql
CREATE TABLE doctor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Professional Info
  registration_number VARCHAR(100), -- Medical Council registration
  registration_year INTEGER,
  specialization VARCHAR(255),
  qualifications JSONB DEFAULT '[]',
    /* Example:
    [
      {"degree": "MBBS", "institution": "AIIMS", "year": 2015},
      {"degree": "MD", "institution": "AIIMS", "year": 2020}
    ]
    */

  -- Experience
  years_of_experience INTEGER,
  languages JSONB DEFAULT '["en"]', -- ["en", "hi", "ta"]

  -- Consultation
  consultation_fee DECIMAL(10,2),
  consultation_duration INTEGER DEFAULT 15, -- minutes
  virtual_consultation_fee DECIMAL(10,2),

  -- Bio
  bio TEXT,
  specializations JSONB DEFAULT '[]',
  services JSONB DEFAULT '[]',

  -- Public Profile (for marketing module)
  public_profile_enabled BOOLEAN DEFAULT false,
  profile_slug VARCHAR(100),
  seo_title VARCHAR(255),
  seo_description TEXT,

  -- Ratings
  average_rating DECIMAL(3,2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_doctor_profiles_user ON doctor_profiles(user_id);
CREATE INDEX idx_doctor_profiles_tenant ON doctor_profiles(tenant_id);
CREATE INDEX idx_doctor_profiles_slug ON doctor_profiles(profile_slug) WHERE public_profile_enabled;

ALTER TABLE doctor_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON doctor_profiles
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 10. Patients Table

```sql
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Tenant (multi-tenant)
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- User account (optional - for patient portal access)
  user_id UUID REFERENCES users(id),

  -- Basic Info
  patient_number VARCHAR(50), -- clinic-specific ID
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  last_name VARCHAR(100),
  full_name VARCHAR(255) GENERATED ALWAYS AS (
    first_name ||
    COALESCE(' ' || middle_name, '') ||
    COALESCE(' ' || last_name, '')
  ) STORED,

  -- Demographics
  date_of_birth DATE NOT NULL,
  age INTEGER GENERATED ALWAYS AS (
    EXTRACT(YEAR FROM AGE(date_of_birth))
  ) STORED,
  gender VARCHAR(20), -- male, female, other
  blood_group VARCHAR(5), -- A+, B+, AB+, O+, A-, B-, AB-, O-

  -- Contact
  email VARCHAR(255),
  phone VARCHAR(50) NOT NULL,
  alternate_phone VARCHAR(50),

  -- Address
  address_line1 TEXT,
  address_line2 TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'IN',
  pincode VARCHAR(20),

  -- Emergency Contact
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(50),
  emergency_contact_relation VARCHAR(100),

  -- Medical Info
  allergies JSONB DEFAULT '[]',
  chronic_conditions JSONB DEFAULT '[]',
  current_medications JSONB DEFAULT '[]',

  -- Profile
  photo_url VARCHAR(500),

  -- Registration
  registration_date DATE DEFAULT CURRENT_DATE,
  registration_source VARCHAR(100), -- walk_in, online, referral, marketing
  referred_by VARCHAR(255),

  -- Status
  status VARCHAR(50) DEFAULT 'active', -- active, inactive, deceased

  -- Metadata
  metadata JSONB DEFAULT '{}',
  notes TEXT,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,

  CONSTRAINT valid_gender CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive', 'deceased'))
);

-- Indexes
CREATE UNIQUE INDEX idx_patients_number_tenant ON patients(tenant_id, patient_number) WHERE deleted_at IS NULL;
CREATE INDEX idx_patients_tenant ON patients(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_patients_phone ON patients(tenant_id, phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_patients_name ON patients USING gin(to_tsvector('english', full_name));
CREATE INDEX idx_patients_registration_date ON patients(tenant_id, registration_date DESC);

-- Row-Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON patients
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 11. Appointments Table

```sql
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Tenant
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Relationship
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES users(id),

  -- Appointment Details
  appointment_type VARCHAR(50) NOT NULL, -- in_person, virtual
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL,

  -- Status
  status VARCHAR(50) NOT NULL DEFAULT 'scheduled',
    -- scheduled, confirmed, checked_in, in_progress, completed,
    -- cancelled, no_show, rescheduled

  -- Reason
  chief_complaint TEXT,
  appointment_notes TEXT,

  -- Check-in
  checked_in_at TIMESTAMP,
  checked_out_at TIMESTAMP,

  -- Virtual Consultation (if applicable)
  meeting_link VARCHAR(500),
  meeting_id VARCHAR(255),

  -- Payment
  consultation_fee DECIMAL(10,2),
  payment_status VARCHAR(50) DEFAULT 'pending', -- pending, paid, refunded
  paid_at TIMESTAMP,

  -- Cancellation
  cancelled_at TIMESTAMP,
  cancelled_by UUID REFERENCES users(id),
  cancellation_reason TEXT,

  -- Rescheduling
  rescheduled_from UUID REFERENCES appointments(id),
  rescheduled_to UUID REFERENCES appointments(id),

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,

  CONSTRAINT valid_appointment_type CHECK (appointment_type IN ('in_person', 'virtual')),
  CONSTRAINT valid_status CHECK (status IN ('scheduled', 'confirmed', 'checked_in', 'in_progress', 'completed', 'cancelled', 'no_show', 'rescheduled'))
);

-- Indexes
CREATE INDEX idx_appointments_tenant ON appointments(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_appointments_patient ON appointments(patient_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_appointments_doctor_date ON appointments(doctor_id, appointment_date) WHERE deleted_at IS NULL;
CREATE INDEX idx_appointments_date_status ON appointments(tenant_id, appointment_date, status);

-- Row-Level Security
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON appointments
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 12. Consultations Table

```sql
CREATE TABLE consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Tenant
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Relationship
  appointment_id UUID REFERENCES appointments(id),
  patient_id UUID NOT NULL REFERENCES patients(id),
  doctor_id UUID NOT NULL REFERENCES users(id),

  -- Consultation Details
  consultation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  consultation_type VARCHAR(50) NOT NULL, -- in_person, virtual, follow_up

  -- SOAP Notes
  soap_notes JSONB DEFAULT '{}',
    /* Example:
    {
      "subjective": "Patient complains of headache for 3 days",
      "objective": {
        "vitals": {
          "blood_pressure": "120/80",
          "temperature": "98.6",
          "pulse": "72",
          "weight": "70"
        },
        "findings": "No visible signs of distress"
      },
      "assessment": "Tension headache",
      "plan": "Prescribe analgesics, rest, follow up in 1 week"
    }
    */

  -- Vitals
  vitals JSONB DEFAULT '{}',

  -- Chief Complaint
  chief_complaint TEXT,

  -- Diagnosis
  diagnosis JSONB DEFAULT '[]',
    /* Example:
    [
      {"icd10_code": "R51", "description": "Headache"},
      {"icd10_code": "M79.1", "description": "Myalgia"}
    ]
    */

  -- Notes
  clinical_notes TEXT,
  doctor_notes TEXT, -- private notes

  -- AI Generated (if AI Scribe module enabled)
  ai_generated_summary TEXT,
  ai_confidence_score DECIMAL(3,2),

  -- Follow-up
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_days INTEGER,
  follow_up_notes TEXT,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT valid_consultation_type CHECK (consultation_type IN ('in_person', 'virtual', 'follow_up'))
);

-- Indexes
CREATE INDEX idx_consultations_tenant ON consultations(tenant_id);
CREATE INDEX idx_consultations_patient ON consultations(patient_id, consultation_date DESC);
CREATE INDEX idx_consultations_doctor ON consultations(doctor_id, consultation_date DESC);
CREATE INDEX idx_consultations_appointment ON consultations(appointment_id);

-- Row-Level Security
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON consultations
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 13. Prescriptions Table

```sql
CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Tenant
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Relationship
  consultation_id UUID REFERENCES consultations(id),
  patient_id UUID NOT NULL REFERENCES patients(id),
  doctor_id UUID NOT NULL REFERENCES users(id),

  -- Prescription Details
  prescription_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  prescription_number VARCHAR(100) UNIQUE,

  -- Diagnosis
  diagnosis TEXT,

  -- Instructions
  general_instructions TEXT,

  -- Follow-up
  follow_up_date DATE,

  -- Status
  status VARCHAR(50) DEFAULT 'active', -- active, completed, cancelled

  -- Digital Signature
  digital_signature TEXT, -- encrypted signature

  -- E-Prescription (if pharmacy module enabled)
  qr_code_url VARCHAR(500),
  sent_to_pharmacy BOOLEAN DEFAULT false,
  sent_to_pharmacy_at TIMESTAMP,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT valid_status CHECK (status IN ('active', 'completed', 'cancelled'))
);

-- Indexes
CREATE INDEX idx_prescriptions_tenant ON prescriptions(tenant_id);
CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id, prescription_date DESC);
CREATE INDEX idx_prescriptions_doctor ON prescriptions(doctor_id, prescription_date DESC);
CREATE INDEX idx_prescriptions_number ON prescriptions(prescription_number);

-- Row-Level Security
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON prescriptions
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 14. Prescription Items Table

```sql
CREATE TABLE prescription_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,

  -- Medicine
  medicine_name VARCHAR(500) NOT NULL,
  medicine_id UUID, -- reference to medicines_master if pharmacy module enabled
  generic_name VARCHAR(500),

  -- Dosage
  dosage VARCHAR(100) NOT NULL, -- 500mg, 10ml, etc.
  form VARCHAR(50), -- tablet, syrup, injection

  -- Instructions
  frequency VARCHAR(100) NOT NULL, -- twice daily, thrice daily
  duration VARCHAR(100) NOT NULL, -- 5 days, 2 weeks
  timing VARCHAR(100), -- before food, after food
  route VARCHAR(50), -- oral, topical, injection

  -- Quantity
  quantity INTEGER,
  unit VARCHAR(50),

  -- Special Instructions
  instructions TEXT,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_prescription_items ON prescription_items(prescription_id);
```

### 15. Invoices/Billing (Clinical)

```sql
CREATE TABLE clinical_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Tenant
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Relationship
  patient_id UUID NOT NULL REFERENCES patients(id),
  appointment_id UUID REFERENCES appointments(id),
  consultation_id UUID REFERENCES consultations(id),

  -- Invoice Details
  invoice_number VARCHAR(100) UNIQUE NOT NULL,
  invoice_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Amounts
  subtotal DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) DEFAULT 0.00,
  discount_percent DECIMAL(5,2) DEFAULT 0.00,
  tax_amount DECIMAL(10,2) DEFAULT 0.00,
  tax_percent DECIMAL(5,2) DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL,

  -- Payment
  amount_paid DECIMAL(10,2) DEFAULT 0.00,
  amount_due DECIMAL(10,2) GENERATED ALWAYS AS (total_amount - amount_paid) STORED,
  payment_status VARCHAR(50) DEFAULT 'pending', -- pending, partial, paid

  -- Notes
  notes TEXT,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT valid_payment_status CHECK (payment_status IN ('pending', 'partial', 'paid', 'refunded'))
);

CREATE INDEX idx_clinical_invoices_tenant ON clinical_invoices(tenant_id, invoice_date DESC);
CREATE INDEX idx_clinical_invoices_patient ON clinical_invoices(patient_id, invoice_date DESC);
CREATE INDEX idx_clinical_invoices_payment_status ON clinical_invoices(tenant_id, payment_status);

ALTER TABLE clinical_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON clinical_invoices
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

---

## Audit & Logging Tables

### 16. Audit Logs

```sql
CREATE SCHEMA IF NOT EXISTS audit;

CREATE TABLE audit.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Context
  tenant_id UUID, -- can be NULL for system-wide events
  user_id UUID,

  -- Event
  event_type VARCHAR(100) NOT NULL,
    -- user_login, patient_created, prescription_generated,
    -- module_activated, subscription_changed, etc.
  entity_type VARCHAR(100), -- patient, appointment, prescription
  entity_id UUID,

  -- Action
  action VARCHAR(50) NOT NULL, -- create, read, update, delete

  -- Details
  before_data JSONB, -- data before change
  after_data JSONB, -- data after change
  changes JSONB, -- specific fields changed

  -- Request Info
  ip_address INET,
  user_agent TEXT,
  request_id UUID,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamp
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_tenant ON audit.audit_logs(tenant_id, created_at DESC);
CREATE INDEX idx_audit_logs_user ON audit.audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_event ON audit.audit_logs(event_type, created_at DESC);

-- Partition by month
CREATE TABLE audit.audit_logs_y2025m01 PARTITION OF audit.audit_logs
  FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

---

## Utility Functions

### Update Timestamp Trigger

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Repeat for all tables with updated_at column
```

### Audit Log Trigger

```sql
CREATE OR REPLACE FUNCTION audit_log_changes()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit.audit_logs (
    tenant_id,
    event_type,
    entity_type,
    entity_id,
    action,
    before_data,
    after_data
  ) VALUES (
    COALESCE(NEW.tenant_id, OLD.tenant_id),
    TG_TABLE_NAME || '_' || lower(TG_OP),
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    lower(TG_OP),
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
  );
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Apply to sensitive tables
CREATE TRIGGER audit_patients_trigger
  AFTER INSERT OR UPDATE OR DELETE ON patients
  FOR EACH ROW EXECUTE FUNCTION audit_log_changes();
```

---

## Migration Strategy

### Phase 1: Foundation (Week 1-2)
1. Create `tenants` table
2. Create `users` table with RLS
3. Create feature flag tables (`modules`, `subscription_plans`, `tenant_subscriptions`)
4. Create audit schema and tables

### Phase 2: Core Modules (Week 3-4)
1. Create `patients` table
2. Create `appointments` table
3. Create `consultations` table
4. Create `prescriptions` and `prescription_items` tables
5. Create `clinical_invoices` table

### Phase 3: Billing & Usage (Week 5-6)
1. Create `module_usage_logs` with partitioning
2. Create `invoices` and `invoice_line_items`
3. Implement usage tracking functions

### Phase 4: Optimization (Week 7-8)
1. Add indexes based on query patterns
2. Implement RLS policies on all tables
3. Set up monitoring and performance tuning
4. Create materialized views for analytics

---

## Backup & Retention

### Backup Strategy
- **Full backup:** Daily at 2 AM UTC
- **Incremental backup:** Every 6 hours
- **WAL archiving:** Enabled for point-in-time recovery
- **Retention:** 30 days for production, 7 days for staging

### Data Retention
- **Audit logs:** 2 years (partition by month)
- **Usage logs:** 2 years (for billing disputes)
- **Soft-deleted records:** 90 days before hard delete
- **Archived tenants:** Move to cold storage after 1 year of inactivity

---

## Performance Optimization

### Partitioning
- `audit_logs` - Monthly partitions
- `module_usage_logs` - Monthly partitions
- Consider partitioning `appointments` by date for large tenants

### Materialized Views
```sql
-- Tenant usage summary (refreshed hourly)
CREATE MATERIALIZED VIEW tenant_usage_summary AS
SELECT
  tenant_id,
  DATE_TRUNC('month', recorded_at) AS month,
  module_name,
  usage_type,
  SUM(usage_count) AS total_usage,
  SUM(usage_amount) AS total_cost
FROM module_usage_logs
GROUP BY 1, 2, 3, 4;

CREATE UNIQUE INDEX ON tenant_usage_summary(tenant_id, month, module_name, usage_type);
```

### Query Optimization
- Use `EXPLAIN ANALYZE` for slow queries
- Add indexes based on common query patterns
- Use connection pooling (PgBouncer)
- Enable query result caching in application

---

**End of Database Schema Documentation**

This schema supports:
✅ Multi-tenancy with RLS
✅ Feature flags and module system
✅ Subscription management
✅ Usage-based billing
✅ Audit logging
✅ All core modules
✅ Scalability (partitioning, indexes)
✅ Security (RLS, encryption, audit)
