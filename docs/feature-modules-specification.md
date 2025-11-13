# Feature Modules Specification

**Version:** 1.0
**Last Updated:** 2025-11-06
**Status:** Draft

## Table of Contents

1. [Overview](#overview)
2. [Module Architecture](#module-architecture)
3. [Core Modules](#core-modules)
4. [Add-On Modules](#add-on-modules)
5. [Module Dependencies](#module-dependencies)
6. [Pricing Strategy](#pricing-strategy)
7. [Implementation Roadmap](#implementation-roadmap)

---

## Overview

The Doctor App platform uses a **modular architecture** where features are packaged as independent modules that can be enabled or disabled per tenant based on their subscription plan. This approach provides:

- **Flexibility**: Tenants pay only for features they need
- **Scalability**: Modules can be developed and deployed independently
- **Maintainability**: Clear separation of concerns
- **Revenue Optimization**: Multiple revenue streams from different modules

### Module Types

1. **Core Modules**: Always available in all plans (Base functionality)
2. **Add-On Modules**: Optional modules activated on-demand (Revenue generators)
3. **Enterprise Modules**: Custom modules for enterprise clients

---

## Module Architecture

### Technical Structure

```
services/api/src/modules/
├── core/                    # Core modules (always loaded)
│   ├── auth/
│   ├── tenants/
│   ├── users/
│   ├── patients/
│   ├── appointments/
│   └── billing/
├── addons/                  # Add-on modules (conditionally loaded)
│   ├── virtual-consulting/
│   ├── ai-scribe/
│   ├── marketing/
│   ├── pharmacy/
│   ├── international/
│   ├── analytics/
│   ├── multi-location/
│   ├── mobile-access/
│   └── health-stack/
└── shared/                  # Shared utilities
```

### Feature Flag System

**Database Schema:**
```sql
-- Tenant subscriptions table
CREATE TABLE tenant_subscriptions (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  plan_tier VARCHAR(50), -- starter, professional, business, enterprise
  status VARCHAR(20), -- active, trial, suspended, cancelled
  enabled_modules JSONB, -- {"ai-scribe": true, "pharmacy": false}
  limits JSONB, -- {"doctors": 3, "patients_per_month": 500, "storage_gb": 50}
  trial_ends_at TIMESTAMP,
  billing_cycle VARCHAR(20), -- monthly, annual
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Module usage tracking for billing
CREATE TABLE module_usage (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  module_name VARCHAR(100),
  usage_type VARCHAR(50), -- api_call, consultation, storage_mb, etc.
  usage_count INTEGER,
  metadata JSONB,
  recorded_at TIMESTAMP
);
```

### Module Loading

**Runtime Module Loading:**
```typescript
// Middleware to check module access
async function checkModuleAccess(moduleName: string, tenantId: string) {
  const subscription = await getSubscription(tenantId);

  if (!subscription.enabled_modules[moduleName]) {
    throw new ModuleNotEnabledException(moduleName);
  }

  // Check usage limits
  const usage = await getModuleUsage(tenantId, moduleName);
  if (usage.exceeded_limit) {
    throw new UsageLimitExceededException(moduleName);
  }

  return true;
}
```

---

## Core Modules

These modules are included in **all subscription plans** and provide the foundation of the platform.

### 1. Authentication & Authorization (`auth`)

**Description:** User authentication, JWT token management, role-based access control

**Key Features:**
- User login/logout
- Password reset
- JWT token generation with tenant context
- Role-based permissions (Doctor, Receptionist, Patient, Admin)
- Session management
- Two-factor authentication (optional)

**Technical Requirements:**
- JWT library (jsonwebtoken)
- Password hashing (bcrypt)
- Redis for session storage

**Database Tables:**
- `users`
- `roles`
- `permissions`
- `user_roles`
- `sessions`

**Always Available:** Yes

---

### 2. Tenant Management (`tenants`)

**Description:** Multi-tenant infrastructure, tenant provisioning, configuration

**Key Features:**
- Tenant registration and onboarding
- Tenant configuration (branding, logo, settings)
- Subdomain management
- Tenant-specific settings
- Tenant suspension/activation

**Technical Requirements:**
- Tenant isolation middleware
- Row-level security policies
- Subdomain routing

**Database Tables:**
- `tenants`
- `tenant_settings`
- `tenant_subscriptions`

**Always Available:** Yes

---

### 3. Patient Management (`patients`)

**Description:** Patient records, registration, medical history

**Key Features:**
- Patient registration with demographic data
- Medical history recording
- Document upload (reports, images)
- Patient search and filtering
- Family member linking
- Patient timeline view

**Technical Requirements:**
- File storage (S3/Azure Blob)
- Full-text search (Elasticsearch)
- Document encryption

**Database Tables:**
- `patients`
- `patient_medical_history`
- `patient_documents`
- `patient_family_links`

**Storage Requirements:**
- Base: 10GB (Starter), 50GB (Professional), 200GB (Business)

**Always Available:** Yes

---

### 4. Appointment Scheduling (`appointments`)

**Description:** In-person appointment booking and management

**Key Features:**
- Calendar view (day/week/month)
- Appointment creation and editing
- Appointment types with durations
- Recurring appointments
- Walk-in patient handling
- Appointment reminders (SMS/Email)
- Waitlist management

**Technical Requirements:**
- Calendar library
- SMS/Email service integration
- Real-time updates (Socket.io)

**Database Tables:**
- `appointments`
- `appointment_types`
- `appointment_reminders`
- `waitlist`

**Always Available:** Yes

---

### 5. Prescription Management (`prescriptions`)

**Description:** Basic prescription generation and printing

**Key Features:**
- Drug search and selection
- Dosage and frequency input
- Prescription templates
- Print to PDF
- Digital prescription storage
- Prescription history

**Technical Requirements:**
- Drug database (master list)
- PDF generation library
- Prescription templates

**Database Tables:**
- `prescriptions`
- `prescription_items`
- `drugs_master`
- `prescription_templates`

**Always Available:** Yes

---

### 6. Billing & Invoicing (`billing`)

**Description:** Basic billing, invoicing, payment collection

**Key Features:**
- Consultation fee billing
- Invoice generation
- Payment recording (cash/card/UPI)
- Receipt generation and printing
- Basic payment reports
- Outstanding payments tracking

**Technical Requirements:**
- Invoice template engine
- Payment gateway integration (basic)
- GST calculation

**Database Tables:**
- `invoices`
- `invoice_items`
- `payments`
- `payment_methods`

**Always Available:** Yes

---

## Add-On Modules

These modules are **optional** and can be activated based on tenant subscription.

---

## Add-On Module 1: Virtual Consulting 🎥

**Module ID:** `virtual-consulting`
**Category:** Telemedicine
**Priority:** High (Phase 2)

### Description
Enables doctors to conduct video consultations with patients remotely. Includes waiting room, screen sharing, consultation recording, and payment integration.

### Key Features

#### Video Infrastructure
- HD video consultations (720p/1080p)
- Audio-only option for low bandwidth
- Screen sharing (doctor and patient)
- Chat during consultation
- Multi-participant support (up to 4)
- Virtual waiting room
- Connection quality indicators

#### Consultation Management
- Schedule virtual appointments
- Send meeting links to patients
- Automated reminders
- Consultation timer and billing
- Post-consultation notes
- Recording (with consent) - optional

#### Integration Points
- Calendar integration with appointment scheduling
- Automatic billing after consultation
- Patient records access during call
- Prescription generation post-call

### Technical Requirements

**Third-Party Services:**
- Agora.io SDK (video infrastructure)
- TURN/STUN servers for WebRTC
- CDN for media delivery

**Backend Services:**
- Real-time signaling server (Socket.io)
- Video session management
- Recording storage (if enabled)

**Frontend Components:**
- Video call UI (React components)
- Virtual waiting room
- Screen sharing controls

**Database Schema:**
```sql
CREATE TABLE virtual_consultations (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  appointment_id UUID,
  doctor_id UUID,
  patient_id UUID,
  session_id VARCHAR(255), -- Agora session
  status VARCHAR(50), -- scheduled, waiting, in_progress, completed, cancelled
  scheduled_at TIMESTAMP,
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  duration_minutes INTEGER,
  recording_url VARCHAR(500),
  metadata JSONB,
  created_at TIMESTAMP
);

CREATE TABLE consultation_participants (
  id UUID PRIMARY KEY,
  consultation_id UUID,
  user_id UUID,
  role VARCHAR(50), -- doctor, patient, observer
  joined_at TIMESTAMP,
  left_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `appointments` - For scheduling
- `patients` - For patient info
- `billing` - For consultation fees
- `prescriptions` - For post-call prescriptions

**Optional Module Integration:**
- `ai-scribe` - For real-time transcription during call
- `international` - For multi-language translation

### Pricing Model

**Pricing Strategy:**
1. **Per-Consultation:** $2-5 per consultation
2. **Monthly Subscription:**
   - Basic: $49/month (50 consultations included)
   - Pro: $99/month (150 consultations included)
   - Unlimited: $199/month

**Usage Metrics to Track:**
- Number of consultations per month
- Total consultation minutes
- Recording storage used
- Bandwidth consumed

**Cost Analysis:**
- Agora.io: ~$1-2 per consultation (10-30 mins)
- Storage: $0.02/GB for recordings
- Bandwidth: ~$0.10/GB

**Target Margin:** 60-70%

### Implementation Complexity

**Complexity:** High
**Estimated Effort:** 6-8 weeks
**Team Required:** 2 backend, 2 frontend, 1 DevOps

**Challenges:**
- WebRTC connectivity across firewalls
- HIPAA-compliant video encryption
- Recording consent management
- Low-bandwidth optimization
- Mobile app support

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ✅ Available (add-on)
- **Business:** ✅ Available (add-on)
- **Enterprise:** ✅ Included

### Compliance Requirements

- **HIPAA:** End-to-end encryption required
- **GDPR:** Consent for recording, data retention policies
- **Telemedicine Regulations:** Varies by country/state

### Success Metrics

- Average consultation duration
- Patient satisfaction scores
- Video quality ratings
- Connection success rate (>95% target)
- Feature adoption rate

---

## Add-On Module 2: AI Medical Scribe 🤖

**Module ID:** `ai-scribe`
**Category:** AI/ML
**Priority:** High (Phase 2)

### Description
AI-powered medical documentation assistant that converts spoken consultations into structured SOAP notes, provides drug interaction checking, and offers clinical decision support.

### Key Features

#### Speech Recognition
- Real-time speech-to-text (Whisper API)
- Medical terminology recognition
- Multi-speaker identification (doctor vs patient)
- Support for medical abbreviations
- Noise reduction for clinic environments

#### Clinical Documentation
- Automatic SOAP note generation
- Chief complaint extraction
- Symptoms and diagnosis summarization
- Treatment plan formatting
- Follow-up recommendations

#### Clinical Decision Support
- Drug interaction checker
- Allergy warnings
- Dosage recommendations based on age/weight
- Differential diagnosis suggestions
- Lab test recommendations

#### AI Features
- Consultation summary generation
- Medical code suggestions (ICD-10, CPT)
- Previous consultation pattern analysis
- Clinical insights and trends

### Technical Requirements

**AI/ML Services:**
- OpenAI Whisper (speech-to-text)
- OpenAI GPT-4 (text generation, summarization)
- Custom ML models for medical NER (Named Entity Recognition)
- Drug interaction database

**Backend Services:**
- Python FastAPI service for AI processing
- Redis queue for async processing
- Vector database for medical knowledge (Pinecone/Weaviate)

**Frontend Components:**
- Microphone integration
- Real-time transcription display
- SOAP note editor with AI suggestions
- Drug interaction warnings UI

**Database Schema:**
```sql
CREATE TABLE ai_consultations (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  consultation_id UUID,
  audio_recording_url VARCHAR(500),
  transcript TEXT,
  soap_notes JSONB, -- {subjective, objective, assessment, plan}
  ai_suggestions JSONB,
  processed_at TIMESTAMP,
  processing_time_seconds INTEGER,
  created_at TIMESTAMP
);

CREATE TABLE ai_usage_logs (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  feature_type VARCHAR(50), -- transcription, summarization, drug_check
  tokens_used INTEGER,
  api_cost_usd DECIMAL(10,4),
  processing_time_ms INTEGER,
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `patients` - For patient context
- `prescriptions` - For drug interaction checking

**Optional Module Integration:**
- `virtual-consulting` - For live transcription during video calls
- `pharmacy` - For enhanced drug database

### Pricing Model

**Pricing Strategy:**
1. **Per-Consultation:** $3-5 per AI-assisted consultation
2. **Monthly Subscription:**
   - Basic: $99/month (50 AI consultations)
   - Pro: $199/month (200 AI consultations)
   - Unlimited: $399/month

**Usage Metrics to Track:**
- Number of AI-assisted consultations
- Transcription minutes
- API tokens consumed (OpenAI)
- Drug interaction checks performed

**Cost Analysis:**
- OpenAI Whisper: ~$0.006/minute
- OpenAI GPT-4: ~$0.50-1.50 per consultation (summarization)
- Vector DB: $70/month (fixed)
- Compute: $0.20 per consultation

**Total Cost per Consultation:** ~$2.00
**Target Margin:** 50-60%

### Implementation Complexity

**Complexity:** High
**Estimated Effort:** 8-10 weeks
**Team Required:** 2 ML engineers, 2 backend, 1 frontend

**Challenges:**
- Medical terminology accuracy
- Real-time processing performance
- HIPAA compliance for audio/transcripts
- Multi-language support
- Handling medical abbreviations
- Doctor trust in AI suggestions

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ✅ Available (add-on)
- **Business:** ✅ Available (add-on)
- **Enterprise:** ✅ Included

### Compliance Requirements

- **HIPAA:** Secure storage of audio and transcripts
- **FDA:** Not a medical device (documentation tool only)
- **Liability:** Disclaimer that doctor must review all AI suggestions

### Success Metrics

- Transcription accuracy (>95% target)
- Time saved per consultation (target: 5-10 minutes)
- Doctor satisfaction with AI suggestions
- Reduction in documentation time
- Feature usage rate

### Training Data Requirements

- Medical conversation datasets
- SOAP note examples (10,000+)
- Drug interaction database (regularly updated)
- Medical terminology dictionary
- Specialty-specific templates

---

## Add-On Module 3: Marketing Suite 📢

**Module ID:** `marketing`
**Category:** Growth & Acquisition
**Priority:** Medium (Phase 2)

### Description
Comprehensive marketing toolkit to help doctors build their online presence, acquire new patients, and manage their reputation.

### Key Features

#### Doctor Profile & SEO
- SEO-optimized public doctor profile page
- Custom domain support (drclinicname.com)
- Rich snippets for search engines
- Practice photos and videos gallery
- Specialization and services listing
- Insurance accepted listing

#### Content Generation
- AI-generated blog posts (medical topics)
- Social media post creation
- Health tips and seasonal content
- Video script generation
- Email newsletter templates

#### Patient Acquisition
- Online booking widget for websites
- Google My Business integration
- Facebook/Instagram booking integration
- Lead capture forms
- Landing page builder

#### Review & Reputation Management
- Review collection automation
- Google Reviews integration
- Testimonial display widgets
- Review response templates
- Sentiment analysis on reviews

#### Analytics & Insights
- Website traffic analytics
- Patient acquisition sources
- Conversion tracking
- ROI calculation
- Competitor analysis

### Technical Requirements

**Third-Party Services:**
- OpenAI GPT-4 (content generation)
- Google My Business API
- Facebook/Instagram Graph API
- Analytics platform (Mixpanel/Amplitude)
- Email service (SendGrid/Mailgun)

**Backend Services:**
- Content management system
- SEO optimization service
- Review aggregation service
- Lead tracking system

**Frontend Components:**
- Public profile page builder
- Content editor with AI assistance
- Analytics dashboard
- Review management interface

**Database Schema:**
```sql
CREATE TABLE doctor_public_profiles (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  doctor_id UUID,
  slug VARCHAR(255) UNIQUE, -- /dr/john-smith
  custom_domain VARCHAR(255),
  profile_data JSONB, -- bio, specializations, education, etc.
  seo_metadata JSONB,
  is_published BOOLEAN,
  published_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE marketing_content (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  content_type VARCHAR(50), -- blog, social_post, email
  title VARCHAR(500),
  content TEXT,
  ai_generated BOOLEAN,
  status VARCHAR(50), -- draft, scheduled, published
  published_at TIMESTAMP,
  engagement_metrics JSONB,
  created_at TIMESTAMP
);

CREATE TABLE leads (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  source VARCHAR(100), -- website, google, facebook, referral
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  message TEXT,
  status VARCHAR(50), -- new, contacted, converted, lost
  converted_to_patient_id UUID,
  created_at TIMESTAMP
);

CREATE TABLE reviews (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  doctor_id UUID,
  platform VARCHAR(50), -- google, internal, facebook
  reviewer_name VARCHAR(255),
  rating INTEGER, -- 1-5
  review_text TEXT,
  sentiment VARCHAR(20), -- positive, neutral, negative
  response_text TEXT,
  responded_at TIMESTAMP,
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `tenants` - For doctor profiles
- `appointments` - For online booking

**Optional Module Integration:**
- `ai-scribe` - For generating health content from consultation insights

### Pricing Model

**Pricing Strategy (Tiered):**

1. **Basic - $49/month:**
   - Public profile page
   - Basic SEO optimization
   - 10 AI-generated posts/month
   - Review collection

2. **Pro - $99/month:**
   - Everything in Basic
   - Custom domain support
   - 30 AI-generated posts/month
   - Google My Business integration
   - Basic analytics
   - Email newsletters (500 contacts)

3. **Premium - $199/month:**
   - Everything in Pro
   - Unlimited content generation
   - Facebook/Instagram integration
   - Advanced analytics & competitor analysis
   - Landing page builder
   - Email newsletters (2000 contacts)
   - Dedicated SEO consultation (monthly)

**Usage Metrics to Track:**
- AI content generation requests
- Profile page views
- Booking widget clicks
- Leads captured
- Email sends

**Cost Analysis:**
- OpenAI API: ~$5-10/month (content generation)
- Email service: $10-20/month
- Analytics: $10/month
- Domain management: $2/month

**Total Cost (Pro Plan):** ~$30-40/month
**Target Margin:** 60%

### Implementation Complexity

**Complexity:** Medium
**Estimated Effort:** 6-8 weeks
**Team Required:** 2 backend, 2 frontend, 1 SEO/Marketing specialist

**Challenges:**
- SEO optimization effectiveness
- Medical content accuracy and compliance
- Integration with multiple platforms (Google, Facebook)
- Content quality control
- HIPAA compliance for testimonials

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ✅ Available (Basic tier)
- **Business:** ✅ Available (Pro tier)
- **Enterprise:** ✅ Included (Premium tier)

### Compliance Requirements

- **Medical Advertising:** Comply with local medical advertising laws
- **Patient Privacy:** Anonymize testimonials, get consent
- **FTC:** Disclose AI-generated content if required
- **HIPAA:** No PHI in public profiles or marketing content

### Success Metrics

- New patient acquisition from marketing
- Profile page views and engagement
- Booking conversion rate (target: 3-5%)
- Review collection rate
- Content engagement (social media)
- ROI for marketing spend

---

## Add-On Module 4: Pharmacy Integration 💊

**Module ID:** `pharmacy`
**Category:** Clinical Operations
**Priority:** Medium (Phase 3)

### Description
Comprehensive pharmacy management including internal inventory, e-prescriptions, external pharmacy network integration, and medicine delivery tracking.

### Key Features

#### Internal Pharmacy Inventory
- Medicine stock management
- Batch and expiry tracking
- Barcode scanner integration
- Low stock alerts
- Automatic reorder points
- Purchase order management
- Supplier management
- Stock valuation reports

#### E-Prescription
- Send prescriptions to external pharmacies
- QR code generation for verification
- Prescription status tracking
- Refill management
- Prescription history

#### External Pharmacy Network
- Partner pharmacy directory
- Prescription forwarding
- Delivery coordination
- Price comparison
- Pharmacy availability checking

#### Medicine Delivery
- Delivery partner integration
- Order tracking
- Delivery status notifications
- Patient delivery preferences

#### Drug Database
- Comprehensive medicine catalog
- Generic alternatives suggestions
- Price database
- Availability checking across pharmacies

### Technical Requirements

**Third-Party Services:**
- Pharmacy aggregator APIs (e.g., PharmEasy, NetMeds)
- Delivery partner APIs (local couriers)
- Drug database API (RxNorm, FDA)
- Barcode scanner SDK

**Backend Services:**
- Inventory management system
- E-prescription service
- Pharmacy network connector
- Stock alert system

**Frontend Components:**
- Inventory dashboard
- Purchase order interface
- E-prescription viewer
- Pharmacy search and selection
- Delivery tracking UI

**Database Schema:**
```sql
CREATE TABLE pharmacy_inventory (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  medicine_id UUID,
  batch_number VARCHAR(100),
  quantity INTEGER,
  unit VARCHAR(50),
  purchase_price DECIMAL(10,2),
  selling_price DECIMAL(10,2),
  expiry_date DATE,
  supplier_id UUID,
  location VARCHAR(100), -- shelf/cabinet location
  minimum_stock_level INTEGER,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE medicines_master (
  id UUID PRIMARY KEY,
  name VARCHAR(500),
  generic_name VARCHAR(500),
  manufacturer VARCHAR(255),
  drug_class VARCHAR(100),
  form VARCHAR(50), -- tablet, syrup, injection
  strength VARCHAR(100),
  package_size VARCHAR(100),
  mrp DECIMAL(10,2),
  hsn_code VARCHAR(50),
  schedule VARCHAR(10), -- H, H1, X
  metadata JSONB
);

CREATE TABLE e_prescriptions (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  prescription_id UUID,
  patient_id UUID,
  pharmacy_id UUID, -- external pharmacy
  status VARCHAR(50), -- sent, accepted, preparing, ready, delivered
  qr_code_url VARCHAR(500),
  delivery_type VARCHAR(50), -- pickup, home_delivery
  delivery_address TEXT,
  total_amount DECIMAL(10,2),
  sent_at TIMESTAMP,
  fulfilled_at TIMESTAMP,
  created_at TIMESTAMP
);

CREATE TABLE pharmacy_partners (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  api_credentials JSONB,
  is_active BOOLEAN,
  service_areas JSONB, -- pincodes served
  created_at TIMESTAMP
);

CREATE TABLE stock_transactions (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  inventory_id UUID,
  transaction_type VARCHAR(50), -- purchase, sale, return, adjustment
  quantity INTEGER,
  unit_price DECIMAL(10,2),
  total_amount DECIMAL(10,2),
  reference_type VARCHAR(50), -- purchase_order, invoice, prescription
  reference_id UUID,
  performed_by UUID,
  notes TEXT,
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `prescriptions` - For e-prescription generation
- `patients` - For delivery addresses
- `billing` - For pharmacy sales

**Optional Module Integration:**
- `ai-scribe` - For drug interaction checking

### Pricing Model

**Pricing Strategy:**

1. **Internal Pharmacy - $99/month:**
   - Inventory management (up to 500 SKUs)
   - Stock alerts
   - Purchase order management
   - Basic reports

2. **E-Prescription Network - $49/month:**
   - Send e-prescriptions to partner pharmacies
   - Track up to 100 prescriptions/month
   - Basic pharmacy directory

3. **Complete Bundle - $129/month:**
   - Both internal + e-prescription
   - Unlimited inventory items
   - Unlimited e-prescriptions
   - Advanced analytics
   - Delivery integration

**Transaction Fees:**
- 2% commission on e-prescription orders fulfilled through platform
- $0.50 per delivery coordination

**Usage Metrics to Track:**
- Number of inventory items
- E-prescriptions sent per month
- Delivery orders coordinated
- Transaction value

**Cost Analysis:**
- Pharmacy API integrations: $10-20/month
- Delivery API: $5/month + per-transaction
- SMS notifications: $0.02/prescription

**Total Monthly Cost:** ~$20-30
**Target Margin:** 70%

### Implementation Complexity

**Complexity:** High
**Estimated Effort:** 8-10 weeks
**Team Required:** 2 backend, 2 frontend, 1 pharmacy domain expert

**Challenges:**
- Drug database accuracy and updates
- Regulatory compliance (drug scheduling)
- Integration with diverse pharmacy systems
- Expiry tracking and notifications
- GST/tax calculations on medicines
- Barcode compatibility with various formats

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ✅ Available (add-on)
- **Business:** ✅ Available (add-on)
- **Enterprise:** ✅ Included

### Compliance Requirements

- **Drug Regulations:** Comply with schedule H, H1, X requirements
- **GST:** Proper tax calculations on medicines
- **Drug Licensing:** Ensure clinic has valid drug license
- **E-Prescription Standards:** Follow national e-prescription standards
- **Data Security:** Secure storage of prescription data

### Success Metrics

- Inventory turnover ratio
- Stock-out incidents (minimize)
- E-prescription fulfillment rate
- Delivery success rate
- Revenue per prescription
- Pharmacist time saved on inventory

---

## Add-On Module 5: International Patient Support 🌍

**Module ID:** `international`
**Category:** Global Expansion
**Priority:** Medium (Phase 3)

### Description
Enable doctors to serve international patients with multi-currency support, timezone management, language translation, and international compliance features.

### Key Features

#### Multi-Currency Support
- Display prices in multiple currencies
- Real-time exchange rate updates
- Multi-currency invoicing
- Currency conversion during checkout
- Historical exchange rate tracking

#### Timezone Management
- Automatic timezone detection
- Appointment scheduling across timezones
- Timezone display in patient's local time
- DST (Daylight Saving Time) handling
- Meeting time confirmation in both timezones

#### Multi-Language Interface
- UI translation (15+ languages)
- Patient communication in native language
- Prescription in multiple languages
- Real-time translation during consultations (chat)
- Medical term translation dictionary

#### International Payments
- International payment gateways (Stripe, PayPal)
- Multiple payment methods (credit card, wire transfer, crypto)
- Currency-specific payment options
- Tax calculation based on country
- Refund handling across currencies

#### Compliance & Legal
- GDPR compliance features
- Data residency options (EU, US, Asia)
- International telehealth regulations
- Consent forms in multiple languages
- Country-specific disclaimers

### Technical Requirements

**Third-Party Services:**
- Currency conversion API (exchangerate-api.com)
- Translation API (Google Translate, DeepL)
- Stripe International
- PayPal
- Timezone database (IANA)

**Backend Services:**
- Multi-currency pricing service
- Translation service
- Timezone conversion middleware
- International payment processor
- Geo-location service

**Frontend Components:**
- Language selector
- Currency selector
- Timezone display components
- International phone input
- Country-specific forms

**Database Schema:**
```sql
CREATE TABLE currency_settings (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  base_currency VARCHAR(3), -- USD, INR, EUR
  supported_currencies JSONB, -- ["USD", "EUR", "GBP", "INR"]
  auto_conversion BOOLEAN,
  exchange_rate_provider VARCHAR(50),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE exchange_rates (
  id UUID PRIMARY KEY,
  from_currency VARCHAR(3),
  to_currency VARCHAR(3),
  rate DECIMAL(15,6),
  effective_date DATE,
  source VARCHAR(50),
  created_at TIMESTAMP
);

CREATE TABLE international_patients (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  patient_id UUID,
  country_code VARCHAR(2),
  timezone VARCHAR(100),
  preferred_language VARCHAR(10),
  preferred_currency VARCHAR(3),
  passport_number VARCHAR(100), -- encrypted
  visa_status VARCHAR(50),
  travel_history JSONB,
  created_at TIMESTAMP
);

CREATE TABLE multi_language_content (
  id UUID PRIMARY KEY,
  entity_type VARCHAR(50), -- prescription, instruction, consent
  entity_id UUID,
  language_code VARCHAR(10),
  translated_content TEXT,
  translation_method VARCHAR(50), -- manual, google_translate, deepl
  reviewed_by UUID,
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `patients` - For international patient data
- `appointments` - For timezone-aware scheduling
- `billing` - For multi-currency payments

**Optional Module Integration:**
- `virtual-consulting` - Essential for international patients
- `ai-scribe` - For translation during consultations

### Pricing Model

**Pricing Strategy:**

1. **International Starter - $49/month:**
   - Multi-currency support (up to 5 currencies)
   - Timezone management
   - Basic translation (UI only)
   - International payments

2. **International Pro - $99/month:**
   - Unlimited currencies
   - Real-time consultation translation
   - GDPR compliance tools
   - Multi-language prescriptions
   - Priority international support

3. **International Enterprise - $299/month:**
   - Everything in Pro
   - Data residency options
   - Dedicated IP for enterprise
   - Custom compliance requirements
   - Multi-region deployment

**Usage Metrics to Track:**
- International patients per month
- Translation API calls
- Currency conversion requests
- International payment transactions

**Cost Analysis:**
- Translation API: $20/month (1M chars)
- Currency API: $10/month
- International payment fees: 2.9% + $0.30 (Stripe)
- Compliance tools: $30/month

**Total Monthly Cost:** ~$60
**Target Margin:** 40%

### Implementation Complexity

**Complexity:** High
**Estimated Effort:** 10-12 weeks
**Team Required:** 3 backend, 2 frontend, 1 compliance specialist

**Challenges:**
- Real-time translation accuracy for medical terms
- Handling multiple payment gateway errors
- Exchange rate volatility
- Timezone DST changes
- GDPR/international compliance
- Medical licensing across countries
- Cultural sensitivity in UI/UX

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ✅ Available (Starter tier)
- **Business:** ✅ Available (Pro tier)
- **Enterprise:** ✅ Included (Enterprise tier)

### Compliance Requirements

- **GDPR:** EU data protection (if serving EU patients)
- **HIPAA:** US healthcare compliance (if serving US patients)
- **Telemedicine Laws:** Varies by country
- **Medical Licensing:** Doctor must be licensed to practice in patient's country
- **Payment Regulations:** PCI-DSS compliance

### Success Metrics

- Number of international patients
- Average consultation value (international vs domestic)
- Payment success rate across regions
- Translation accuracy ratings
- International patient satisfaction
- Geographic distribution of patients

---

## Add-On Module 6: Advanced Analytics 📊

**Module ID:** `analytics`
**Category:** Business Intelligence
**Priority:** Low (Phase 3)

### Description
Comprehensive analytics and reporting platform with predictive models, custom dashboards, and data export capabilities.

### Key Features

#### Dashboards
- Real-time clinic performance dashboard
- Patient flow analytics
- Revenue and financial metrics
- Appointment trends
- Staff productivity metrics
- Custom dashboard builder

#### Reports
- Daily, weekly, monthly reports
- Appointment reports
- Revenue reports
- Patient demographics
- Drug prescription patterns
- Referral source analysis

#### Predictive Analytics
- Patient no-show prediction
- Revenue forecasting
- Seasonal trend analysis
- Patient churn risk
- Appointment demand prediction

#### Custom Analytics
- Build custom reports with drag-and-drop
- SQL query builder for advanced users
- Scheduled report generation
- Email/WhatsApp report delivery
- Report sharing with stakeholders

#### Data Export
- Export to Excel, CSV, PDF
- API access to raw data
- Integration with BI tools (Tableau, Power BI)
- Data warehouse connector

### Technical Requirements

**Third-Party Services:**
- Analytics platform (Mixpanel/Amplitude)
- Data warehouse (Snowflake/BigQuery)
- ML platform for predictive models (AWS SageMaker)
- Visualization library (Chart.js, D3.js)

**Backend Services:**
- Data aggregation service
- ML model serving
- Report generation service
- Data export service
- Query optimizer

**Frontend Components:**
- Dashboard builder
- Chart components library
- Report viewer
- Query builder interface
- Data table with filters

**Database Schema:**
```sql
CREATE TABLE analytics_dashboards (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  name VARCHAR(255),
  description TEXT,
  layout JSONB, -- widget positions and configurations
  is_default BOOLEAN,
  created_by UUID,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE analytics_widgets (
  id UUID PRIMARY KEY,
  dashboard_id UUID,
  widget_type VARCHAR(50), -- chart, kpi, table, custom
  title VARCHAR(255),
  data_source JSONB, -- query configuration
  visualization_config JSONB,
  refresh_interval INTEGER, -- seconds
  created_at TIMESTAMP
);

CREATE TABLE custom_reports (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  name VARCHAR(255),
  description TEXT,
  report_type VARCHAR(50), -- tabular, chart, combined
  query_config JSONB,
  schedule JSONB, -- cron expression for scheduled reports
  recipients JSONB, -- email addresses
  created_by UUID,
  created_at TIMESTAMP
);

CREATE TABLE analytics_cache (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  cache_key VARCHAR(255),
  data JSONB,
  expires_at TIMESTAMP,
  created_at TIMESTAMP
);

-- Data warehouse tables (BigQuery/Snowflake)
CREATE TABLE fact_appointments (
  tenant_id UUID,
  appointment_id UUID,
  patient_id UUID,
  doctor_id UUID,
  appointment_date DATE,
  appointment_time TIME,
  status VARCHAR(50),
  duration_minutes INTEGER,
  revenue DECIMAL(10,2),
  no_show BOOLEAN,
  created_at TIMESTAMP
);

CREATE TABLE fact_consultations (
  tenant_id UUID,
  consultation_id UUID,
  appointment_id UUID,
  consultation_type VARCHAR(50), -- in_person, virtual
  duration_minutes INTEGER,
  prescriptions_count INTEGER,
  lab_tests_ordered INTEGER,
  revenue DECIMAL(10,2),
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- All core modules (for data aggregation)

**Optional Module Integration:**
- All add-on modules (more data = better insights)

### Pricing Model

**Pricing Strategy:**

1. **Analytics Basic - $49/month:**
   - Pre-built dashboards (5)
   - Standard reports (15)
   - Data export (Excel, PDF)
   - 6-month data retention

2. **Analytics Pro - $99/month:**
   - Custom dashboards (unlimited)
   - Custom report builder
   - Predictive analytics (basic)
   - Scheduled reports
   - 2-year data retention
   - API access

3. **Analytics Enterprise - $299/month:**
   - Everything in Pro
   - Advanced ML models
   - Data warehouse access
   - BI tool integration
   - Dedicated analytics consultant
   - Unlimited data retention
   - White-label reports

**Usage Metrics to Track:**
- Number of custom dashboards
- Report generation count
- Data export volume
- API calls
- Query complexity

**Cost Analysis:**
- Data warehouse: $50-100/month
- ML platform: $30/month
- Visualization tools: $20/month

**Total Monthly Cost:** ~$100-150 (Enterprise)
**Target Margin:** 50%

### Implementation Complexity

**Complexity:** High
**Estimated Effort:** 8-10 weeks
**Team Required:** 2 data engineers, 1 backend, 1 frontend, 1 data analyst

**Challenges:**
- Query performance on large datasets
- Data warehouse setup and ETL pipelines
- ML model accuracy
- Multi-tenant data aggregation
- Real-time vs batch processing trade-offs
- Custom query security (prevent tenant data leakage)

### Target Subscription Tiers

- **Starter:** ⚠️ Basic reports only
- **Professional:** ✅ Available (Basic tier)
- **Business:** ✅ Available (Pro tier)
- **Enterprise:** ✅ Included (Enterprise tier)

### Compliance Requirements

- **Data Privacy:** Aggregate data only, no PHI export
- **HIPAA:** De-identified data for analytics
- **GDPR:** Anonymize patient data in exports

### Success Metrics

- Dashboard usage frequency
- Report generation count
- Data-driven decision impact
- Customer satisfaction with insights
- Predictive model accuracy
- Time to insight (query performance)

---

## Add-On Module 7: Multi-Location Management 🏥

**Module ID:** `multi-location`
**Category:** Enterprise Operations
**Priority:** Low (Phase 3)

### Description
Manage multiple clinic locations with centralized reporting, staff management, inventory sync, and location-specific configurations.

### Key Features

#### Location Management
- Add/edit multiple clinic locations
- Location-specific settings (hours, contact, services)
- Location-specific branding
- Service availability per location
- Location capacity management

#### Staff Management
- Assign staff to locations
- Multi-location access for staff
- Location-specific roles and permissions
- Staff scheduling across locations
- Staff performance by location

#### Centralized Reporting
- Consolidated reports across all locations
- Location comparison analytics
- Cross-location patient transfers
- Inventory across locations
- Revenue by location

#### Appointment Routing
- Patients can choose location
- Automatic location suggestion based on proximity
- Cross-location appointment scheduling
- Waitlist across locations

#### Inventory Sync
- Transfer inventory between locations
- Stock alerts per location
- Centralized purchase orders
- Location-specific suppliers

### Technical Requirements

**Backend Services:**
- Location management service
- Multi-location query router
- Staff assignment service
- Inventory transfer service
- Consolidated reporting service

**Frontend Components:**
- Location selector
- Multi-location dashboard
- Location comparison views
- Staff assignment interface
- Inter-location transfer UI

**Database Schema:**
```sql
CREATE TABLE locations (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  name VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  pincode VARCHAR(20),
  phone VARCHAR(50),
  email VARCHAR(255),
  coordinates GEOGRAPHY(POINT), -- lat/long for maps
  operating_hours JSONB,
  services_offered JSONB,
  capacity INTEGER, -- max patients per day
  is_active BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE staff_locations (
  id UUID PRIMARY KEY,
  staff_id UUID,
  location_id UUID,
  is_primary BOOLEAN,
  working_hours JSONB, -- per location
  effective_from DATE,
  effective_to DATE,
  created_at TIMESTAMP
);

CREATE TABLE inter_location_transfers (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  transfer_type VARCHAR(50), -- inventory, patient_referral
  from_location_id UUID,
  to_location_id UUID,
  entity_id UUID, -- patient_id or inventory_id
  status VARCHAR(50), -- pending, in_transit, completed
  requested_by UUID,
  approved_by UUID,
  completed_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP
);

CREATE TABLE location_settings (
  id UUID PRIMARY KEY,
  location_id UUID,
  setting_key VARCHAR(100),
  setting_value JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `tenants` - For multi-location config
- `appointments` - For location-based scheduling
- All other core modules (location-scoped)

**Optional Module Integration:**
- `pharmacy` - For inventory across locations
- `analytics` - For location comparison

### Pricing Model

**Pricing Strategy:**

**Per Additional Location:** $49/month/location

**Multi-Location Bundle:**
- 3 locations: $129/month ($43/location)
- 5 locations: $199/month ($40/location)
- 10+ locations: Custom pricing

**Includes:**
- Centralized dashboard
- Staff management across locations
- Consolidated reporting
- Inventory sync
- Cross-location analytics

**Usage Metrics to Track:**
- Number of locations
- Appointments per location
- Staff across locations
- Inter-location transfers

**Cost Analysis:**
- Minimal additional infrastructure cost
- Data storage: ~$5/location/month
- Query complexity overhead

**Total Cost per Location:** ~$5-10
**Target Margin:** 75%

### Implementation Complexity

**Complexity:** Medium
**Estimated Effort:** 6-8 weeks
**Team Required:** 2 backend, 2 frontend

**Challenges:**
- Multi-location query optimization
- Data consistency across locations
- Staff scheduling conflicts
- Location-specific settings management
- Inventory transfer logistics
- Reporting aggregation performance

### Target Subscription Tiers

- **Starter:** ❌ Not available (1 location only)
- **Professional:** ❌ Not available (1 location only)
- **Business:** ✅ Available (add-on)
- **Enterprise:** ✅ Included (unlimited locations)

### Compliance Requirements

- Same as base platform (HIPAA, GDPR)
- Location-specific licensing (if required)

### Success Metrics

- Number of active locations per tenant
- Cross-location patient transfers
- Staff utilization across locations
- Revenue per location
- Location expansion rate

---

## Add-On Module 8: Patient Mobile App Access 📱

**Module ID:** `mobile-access`
**Category:** Patient Engagement
**Priority:** Medium (Phase 4)

### Description
White-label mobile app for patients (iOS/Android) with appointment booking, medical records access, payments, and health tracking.

### Key Features

#### Patient App Features
- Appointment booking and rescheduling
- View medical records and prescriptions
- Lab reports access
- Payment for consultations
- Video consultation access
- Health tracker (vitals, medications)
- Push notifications
- In-app chat with clinic staff

#### White-Label Branding
- Clinic logo and colors
- Custom app name
- Branded splash screen
- App store presence (clinic's name)

#### Health Tracking
- Daily vitals logging (BP, sugar, weight)
- Medication reminders
- Symptom tracker
- Health goals and progress

#### Communication
- In-app messaging with doctors
- Appointment reminders
- Prescription refill reminders
- Health tips and updates

### Technical Requirements

**Mobile Development:**
- React Native (iOS + Android)
- White-label app generation system
- Push notifications (Firebase Cloud Messaging)
- In-app purchases (for iOS/Android)

**Backend Services:**
- Mobile API gateway
- Push notification service
- App configuration service
- White-label app builder
- App store deployment automation

**Third-Party Services:**
- Firebase (push notifications, analytics)
- App store accounts (Apple, Google)
- Code signing services
- App analytics (Mixpanel)

**Database Schema:**
```sql
CREATE TABLE mobile_app_configs (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  app_name VARCHAR(255),
  package_name VARCHAR(255), -- com.clinic.patientapp
  branding JSONB, -- logo, colors, fonts
  features_enabled JSONB,
  app_store_url_ios VARCHAR(500),
  app_store_url_android VARCHAR(500),
  is_published BOOLEAN,
  published_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE patient_devices (
  id UUID PRIMARY KEY,
  patient_id UUID,
  device_type VARCHAR(50), -- ios, android
  device_token VARCHAR(500), -- push notification token
  app_version VARCHAR(50),
  os_version VARCHAR(50),
  last_active_at TIMESTAMP,
  created_at TIMESTAMP
);

CREATE TABLE patient_health_logs (
  id UUID PRIMARY KEY,
  patient_id UUID,
  log_type VARCHAR(50), -- blood_pressure, glucose, weight
  value JSONB,
  logged_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP
);

CREATE TABLE in_app_messages (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  patient_id UUID,
  sender_id UUID,
  sender_type VARCHAR(50), -- patient, doctor, staff
  message TEXT,
  attachments JSONB,
  is_read BOOLEAN,
  read_at TIMESTAMP,
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `patients` - For patient data
- `appointments` - For booking
- `prescriptions` - For prescription access

**Optional Module Integration:**
- `virtual-consulting` - For video calls in app
- `pharmacy` - For medicine orders

### Pricing Model

**Pricing Strategy:**

1. **Basic Mobile Access - $99/month:**
   - White-label app (single build)
   - Basic features (booking, records, payments)
   - 500 monthly active users
   - Push notifications

2. **Pro Mobile Access - $199/month:**
   - Everything in Basic
   - Health tracking features
   - In-app messaging
   - 2000 monthly active users
   - Custom features (1-2)

3. **Enterprise Mobile Access - $499/month:**
   - Everything in Pro
   - Unlimited active users
   - Full white-label (app store presence)
   - Priority app updates
   - Dedicated app support
   - Custom integrations

**One-Time Setup Fee:** $999 (app store submission, branding)

**Usage Metrics to Track:**
- Monthly active users (MAU)
- App downloads
- Push notification sends
- In-app bookings
- Health log entries

**Cost Analysis:**
- App store fees: $99/year (Apple) + $25/year (Google)
- Firebase: $25-50/month (push notifications)
- Code signing: $20/month
- Maintenance: $100/month

**Total Monthly Cost:** ~$200-250
**Target Margin:** 50%

### Implementation Complexity

**Complexity:** Very High
**Estimated Effort:** 12-16 weeks
**Team Required:** 2 mobile developers, 2 backend, 1 UI/UX designer

**Challenges:**
- White-label app generation automation
- App store review and approval
- Push notification reliability
- Offline mode for health logs
- App performance optimization
- Different OS versions support
- In-app payment integration

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ⚠️ Basic version (limited)
- **Business:** ✅ Available (Pro tier)
- **Enterprise:** ✅ Included (Enterprise tier)

### Compliance Requirements

- **HIPAA:** Secure mobile data transmission
- **App Store Guidelines:** Comply with Apple/Google policies
- **COPPA:** If app used by minors (<13)
- **Data Privacy:** Clear privacy policy in app

### Success Metrics

- App downloads and MAU
- Patient engagement (bookings via app)
- Health tracking adoption
- In-app payment conversion
- App store ratings (target: 4.5+)
- Push notification engagement rate

---

## Add-On Module 9: Health Stack Integration 🔗

**Module ID:** `health-stack`
**Category:** Compliance & Interoperability
**Priority:** Low (Phase 4) - India-Specific

### Description
Integration with India's ABDM (Ayushman Bharat Digital Mission), health records exchange, and government health programs.

### Key Features

#### ABDM Integration
- Generate ABHA (Ayushman Bharat Health Account) IDs
- Link patient records to ABHA
- Fetch patient health records from ABDM
- Share health records via ABDM
- Consent management for data sharing

#### Health Information Exchange (HIE)
- Send/receive health records from other hospitals
- Standardized data formats (HL7 FHIR)
- Electronic health records (EHR) sync
- Lab result exchange
- Prescription exchange

#### Government Programs
- Ayushman Bharat scheme integration
- Claim submission for insured patients
- Government health scheme verification
- e-Sanjeevani integration (telemedicine)

#### Compliance Tools
- ABDM compliance checker
- Health data standards validator
- Consent audit logs
- Data access logs

### Technical Requirements

**Third-Party Services:**
- ABDM Sandbox and Production APIs
- NDHM (National Digital Health Mission) gateway
- FHIR server (for health data exchange)
- Government authentication services (Aadhaar OTP)

**Backend Services:**
- ABDM connector service
- FHIR data mapper
- Consent management service
- Health record sync service
- Claim submission service

**Frontend Components:**
- ABHA ID generation UI
- Consent management interface
- Health record viewer (FHIR format)
- Claim submission forms

**Database Schema:**
```sql
CREATE TABLE abha_accounts (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  patient_id UUID,
  abha_id VARCHAR(50), -- 14-digit ABHA ID
  abha_address VARCHAR(255), -- username@abdm
  mobile VARCHAR(15),
  email VARCHAR(255),
  linked_at TIMESTAMP,
  consent_given BOOLEAN,
  created_at TIMESTAMP
);

CREATE TABLE health_consents (
  id UUID PRIMARY KEY,
  patient_id UUID,
  requester_id VARCHAR(255), -- hospital/doctor requesting access
  purpose VARCHAR(255),
  data_types JSONB, -- prescriptions, lab_reports, consultation_notes
  consent_status VARCHAR(50), -- granted, denied, expired, revoked
  valid_from TIMESTAMP,
  valid_to TIMESTAMP,
  granted_at TIMESTAMP,
  created_at TIMESTAMP
);

CREATE TABLE health_record_exchanges (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  patient_id UUID,
  exchange_type VARCHAR(50), -- send, receive
  external_entity VARCHAR(255), -- other hospital/clinic
  record_type VARCHAR(100), -- prescription, lab_report, consultation
  fhir_resource JSONB,
  consent_id UUID,
  status VARCHAR(50), -- pending, completed, failed
  exchanged_at TIMESTAMP,
  created_at TIMESTAMP
);

CREATE TABLE insurance_claims (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  patient_id UUID,
  scheme_type VARCHAR(100), -- ayushman_bharat, cghs, etc.
  claim_id VARCHAR(255),
  consultation_id UUID,
  claim_amount DECIMAL(10,2),
  status VARCHAR(50), -- submitted, approved, rejected, settled
  submitted_at TIMESTAMP,
  settled_at TIMESTAMP,
  rejection_reason TEXT,
  created_at TIMESTAMP
);
```

### Module Dependencies

**Required Core Modules:**
- `patients` - For linking ABHA
- `prescriptions` - For health record exchange
- `billing` - For insurance claims

**Optional Module Integration:**
- `virtual-consulting` - For e-Sanjeevani integration

### Pricing Model

**Pricing Strategy:**

1. **ABDM Basic - $49/month:**
   - ABHA ID generation
   - Basic health record linking
   - Consent management
   - 100 ABHA links/month

2. **ABDM Pro - $99/month:**
   - Everything in Basic
   - Health record exchange (HIE)
   - Unlimited ABHA links
   - Insurance claim submission (basic)

3. **ABDM Enterprise - $299/month:**
   - Everything in Pro
   - Priority ABDM support
   - Custom FHIR mappings
   - Bulk patient onboarding
   - Government scheme integrations
   - Compliance certification assistance

**One-Time Setup Fee:** $499 (ABDM sandbox testing, certification)

**Usage Metrics to Track:**
- ABHA IDs generated
- Health records exchanged
- Consent requests
- Insurance claims submitted

**Cost Analysis:**
- ABDM API: Free (government)
- FHIR server: $30/month
- Compliance tools: $20/month

**Total Monthly Cost:** ~$50-80
**Target Margin:** 40%

### Implementation Complexity

**Complexity:** Very High
**Estimated Effort:** 10-12 weeks
**Team Required:** 2 backend (FHIR/HL7 expertise), 1 frontend, 1 compliance specialist

**Challenges:**
- ABDM API complexity and documentation
- FHIR data mapping from proprietary formats
- Consent management complexity
- Government API reliability
- Certification and compliance process
- Aadhaar integration (e-KYC)
- Testing in ABDM sandbox

### Target Subscription Tiers

- **Starter:** ❌ Not available
- **Professional:** ✅ Available (Basic tier)
- **Business:** ✅ Available (Pro tier)
- **Enterprise:** ✅ Included (Enterprise tier)

### Compliance Requirements

- **ABDM Standards:** Full compliance with NDHM guidelines
- **Data Privacy:** IT Act 2000, DPDPA 2023
- **Consent Framework:** ABDM consent framework
- **Aadhaar:** Compliance with Aadhaar regulations
- **Security:** Government security standards

### Success Metrics

- Number of ABHA IDs generated
- Health records exchanged (send/receive)
- Consent grant rate
- Insurance claim approval rate
- ABDM uptime and API success rate
- Patient satisfaction with seamless records

---

## Module Dependencies Matrix

| Module | Depends On (Core) | Depends On (Add-On) | Enables |
|--------|------------------|---------------------|---------|
| **Virtual Consulting** | appointments, patients, billing, prescriptions | ai-scribe (optional), international (optional) | Remote patient care |
| **AI Scribe** | patients, prescriptions | - | Faster documentation |
| **Marketing** | tenants, appointments | - | Patient acquisition |
| **Pharmacy** | prescriptions, patients, billing | ai-scribe (optional) | E-commerce, inventory |
| **International** | patients, appointments, billing | virtual-consulting (recommended) | Global expansion |
| **Analytics** | All core modules | All add-ons (more data) | Business insights |
| **Multi-Location** | All core modules | pharmacy, analytics | Enterprise scaling |
| **Mobile Access** | patients, appointments, prescriptions | virtual-consulting, pharmacy | Patient engagement |
| **Health Stack** | patients, prescriptions, billing | virtual-consulting (optional) | Government compliance |

---

## Pricing Strategy Summary

### Revenue Models

1. **Fixed Monthly Subscription:**
   - Predictable revenue
   - Easy to budget for customers
   - Used for: Marketing, Multi-Location, Mobile Access

2. **Usage-Based Pricing:**
   - Pay-per-use (consultations, API calls)
   - Scales with customer growth
   - Used for: Virtual Consulting, AI Scribe

3. **Hybrid Model:**
   - Base subscription + overage charges
   - Best of both worlds
   - Used for: Pharmacy, International, Analytics

4. **Transaction Fees:**
   - Commission on transactions
   - Aligns with customer success
   - Used for: Pharmacy (e-prescriptions), Mobile Access (in-app purchases)

### Bundle Pricing

**Recommended Bundles:**

1. **Telemedicine Bundle** ($199/month):
   - Virtual Consulting
   - AI Scribe (Basic)
   - International Support (Starter)
   - Save $48/month

2. **Growth Bundle** ($249/month):
   - Marketing Suite (Pro)
   - Patient Mobile App (Basic)
   - Analytics (Basic)
   - Save $49/month

3. **Clinical Excellence Bundle** ($299/month):
   - AI Scribe (Pro)
   - Pharmacy Integration
   - Analytics (Pro)
   - Save $99/month

4. **Enterprise Complete** ($799/month):
   - All modules included
   - Multi-location (up to 10)
   - Priority support
   - Save $600+/month

---

## Implementation Roadmap

### Phase 1: Foundation (Months 1-3)
**Focus:** Core platform + Feature flag system
- Multi-tenant infrastructure
- Subscription management
- Feature flag engine
- Module loading system

**No add-on modules yet**

---

### Phase 2: Revenue Drivers (Months 4-6)
**Launch Modules:**
1. **Virtual Consulting** (High Priority)
   - Immediate revenue potential
   - Market demand high

2. **AI Scribe** (High Priority)
   - Unique differentiator
   - High perceived value

3. **Marketing Suite** (Medium Priority)
   - Attracts new customers
   - Low technical complexity

**Revenue Target:** $50-100K MRR from add-ons

---

### Phase 3: Scale & Expansion (Months 7-10)
**Launch Modules:**
1. **International** (Medium Priority)
   - Global market expansion

2. **Pharmacy** (Medium Priority)
   - Additional revenue stream (commissions)

3. **Analytics** (Low Priority)
   - Enterprise feature
   - Increases ACV

**Revenue Target:** $150-250K MRR

---

### Phase 4: Enterprise & Ecosystem (Months 11-14)
**Launch Modules:**
1. **Multi-Location** (Enterprise)
2. **Mobile Access** (Patient engagement)
3. **Health Stack** (India-specific compliance)

**Revenue Target:** $300-500K MRR

---

## Technical Implementation Guidelines

### Module Development Checklist

For each new module, ensure:

- [ ] Feature flag entry in database
- [ ] Module-specific database migrations
- [ ] API endpoints with module access middleware
- [ ] Usage tracking implementation
- [ ] Frontend components with module checks
- [ ] Unit tests (80%+ coverage)
- [ ] Integration tests
- [ ] Documentation (API, user guide)
- [ ] Pricing configuration
- [ ] Billing integration
- [ ] Usage limit enforcement
- [ ] Graceful degradation when disabled
- [ ] Security review
- [ ] Performance testing
- [ ] Compliance check (HIPAA, GDPR)

### Module Activation Flow

```typescript
// User requests to enable module
async function activateModule(tenantId: string, moduleName: string, plan: string) {
  // 1. Verify tenant subscription allows this module
  const subscription = await getSubscription(tenantId);
  if (!canEnableModule(subscription.plan, moduleName)) {
    throw new Error("Module not available in current plan");
  }

  // 2. Check if dependencies are met
  const dependencies = MODULE_DEPENDENCIES[moduleName];
  for (const dep of dependencies) {
    if (!subscription.enabled_modules[dep]) {
      throw new Error(`Required module ${dep} not enabled`);
    }
  }

  // 3. Run module-specific setup
  await runModuleSetup(tenantId, moduleName);

  // 4. Enable feature flag
  await enableFeatureFlag(tenantId, moduleName);

  // 5. Update billing
  await addModuleToInvoice(tenantId, moduleName, plan);

  // 6. Notify user
  await notifyModuleActivated(tenantId, moduleName);

  // 7. Log activation
  await auditLog.create({
    tenant_id: tenantId,
    action: "module_activated",
    module: moduleName,
    timestamp: new Date()
  });
}
```

---

## Success Metrics & KPIs

### Platform-Wide Metrics

- **Module Adoption Rate:** % of tenants with at least 1 add-on
- **Average Modules per Tenant:** Target 2-3
- **Module Revenue per Tenant:** Target $150-200/month
- **Module Churn Rate:** Target <5%
- **Module Activation Time:** <5 minutes from request to live

### Per-Module Metrics

Track for each module:
- Activation rate (% of eligible tenants)
- Usage frequency
- User satisfaction (NPS)
- Support tickets per active user
- Revenue per module
- Churn rate
- Feature utilization within module

---

## Conclusion

This modular architecture provides:

1. **Flexibility:** Tenants pay only for what they need
2. **Scalability:** Modules can be developed independently
3. **Revenue Growth:** Multiple monetization streams
4. **Competitive Advantage:** Unique combinations of features
5. **Market Segmentation:** Serve solo practitioners to large clinics

**Next Steps:**
1. Prioritize modules based on market demand
2. Develop feature flag infrastructure (Phase 1)
3. Build first 2-3 modules (Phase 2)
4. Gather customer feedback and iterate
5. Expand module catalog based on demand

---

**Document Version:** 1.0
**Maintained By:** Product & Engineering Teams
**Review Frequency:** Quarterly
**Last Review:** 2025-11-06
