import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Seed Modules
  console.log('📦 Seeding modules...');
  const modules = [
    {
      name: 'core',
      displayName: 'Core Features',
      category: 'core',
      pricingModel: 'fixed',
      basePrice: 0,
      isActive: true,
    },
    {
      name: 'virtual-consulting',
      displayName: 'Virtual Consulting',
      category: 'telemedicine',
      pricingModel: 'hybrid',
      basePrice: 99,
      isActive: true,
    },
    {
      name: 'ai-scribe',
      displayName: 'AI Medical Scribe',
      category: 'ai',
      pricingModel: 'usage_based',
      basePrice: 99,
      isActive: true,
    },
    {
      name: 'marketing',
      displayName: 'Marketing Suite',
      category: 'growth',
      pricingModel: 'fixed',
      basePrice: 99,
      isActive: true,
    },
    {
      name: 'pharmacy',
      displayName: 'Pharmacy Integration',
      category: 'clinical',
      pricingModel: 'hybrid',
      basePrice: 99,
      isActive: true,
    },
    {
      name: 'international',
      displayName: 'International Patients',
      category: 'global',
      pricingModel: 'fixed',
      basePrice: 99,
      isActive: true,
    },
    {
      name: 'analytics',
      displayName: 'Advanced Analytics',
      category: 'business_intelligence',
      pricingModel: 'fixed',
      basePrice: 99,
      isActive: true,
    },
    {
      name: 'multi-location',
      displayName: 'Multi-Location',
      category: 'enterprise',
      pricingModel: 'per_location',
      basePrice: 49,
      isActive: true,
    },
    {
      name: 'mobile-access',
      displayName: 'Patient Mobile App',
      category: 'patient_engagement',
      pricingModel: 'fixed',
      basePrice: 199,
      isActive: true,
    },
    {
      name: 'health-stack',
      displayName: 'Health Stack Integration',
      category: 'compliance',
      pricingModel: 'fixed',
      basePrice: 99,
      isActive: true,
    },
  ];

  for (const module of modules) {
    await prisma.module.upsert({
      where: { name: module.name },
      update: module,
      create: module,
    });
  }

  // Seed Subscription Plans
  console.log('💳 Seeding subscription plans...');
  const plans = [
    {
      name: 'starter',
      displayName: 'Starter',
      priceMonthly: 29,
      priceAnnual: 290,
      currency: 'USD',
      limits: {
        doctors: 1,
        locations: 1,
        patients_per_month: 100,
        storage_gb: 10,
        staff_users: 2,
      },
      includedModules: ['core'],
      isActive: true,
      isPublic: true,
      sortOrder: 1,
    },
    {
      name: 'professional',
      displayName: 'Professional',
      priceMonthly: 99,
      priceAnnual: 990,
      currency: 'USD',
      limits: {
        doctors: 3,
        locations: 1,
        patients_per_month: 500,
        storage_gb: 50,
        staff_users: 5,
      },
      includedModules: ['core'],
      isActive: true,
      isPublic: true,
      sortOrder: 2,
    },
    {
      name: 'business',
      displayName: 'Business',
      priceMonthly: 299,
      priceAnnual: 2990,
      currency: 'USD',
      limits: {
        doctors: -1,
        locations: 1,
        patients_per_month: 2000,
        storage_gb: 200,
        staff_users: 20,
      },
      includedModules: ['core'],
      isActive: true,
      isPublic: true,
      sortOrder: 3,
    },
    {
      name: 'enterprise',
      displayName: 'Enterprise',
      priceMonthly: 0,
      priceAnnual: 0,
      currency: 'USD',
      limits: {
        doctors: -1,
        locations: -1,
        patients_per_month: -1,
        storage_gb: -1,
        staff_users: -1,
      },
      includedModules: [
        'core',
        'virtual-consulting',
        'ai-scribe',
        'marketing',
        'pharmacy',
        'international',
        'analytics',
      ],
      isActive: true,
      isPublic: false,
      sortOrder: 4,
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { name: plan.name },
      update: plan,
      create: plan,
    });
  }

  // Seed Demo Tenant
  console.log('🏥 Seeding demo tenant...');
  const demoTenant = await prisma.tenant.upsert({
    where: { slug: 'demo-clinic' },
    update: {},
    create: {
      name: 'Demo Clinic',
      slug: 'demo-clinic',
      subdomain: 'demo',
      email: 'admin@democlinic.com',
      phone: '+1234567890',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      country: 'US',
      pincode: '10001',
      status: 'ACTIVE',
      settings: {
        timezone: 'America/New_York',
        currency: 'USD',
        language: 'en',
      },
    },
  });

  // Get starter plan
  const starterPlan = await prisma.subscriptionPlan.findUnique({
    where: { name: 'starter' },
  });

  if (!starterPlan) {
    throw new Error('Starter plan not found. Make sure to seed subscription plans first.');
  }

  // Create subscription for demo tenant
  await prisma.tenantSubscription.upsert({
    where: { tenantId: demoTenant.id },
    update: {},
    create: {
      tenantId: demoTenant.id,
      planId: starterPlan.id,
      status: 'TRIAL',
      billingCycle: 'monthly',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isTrial: true,
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      enabledModules: {
        core: { enabled: true, enabledAt: new Date().toISOString() },
      },
      limits: starterPlan.limits as any,
      currentUsage: {},
      monthlyAmount: starterPlan.priceMonthly,
      addonAmount: 0,
    },
  });

  // Seed Demo Users
  console.log('👤 Seeding demo users...');
  const passwordHash = await bcrypt.hash('password123', 10);

  let adminUser = await prisma.user.findFirst({
    where: { email: 'admin@democlinic.com', tenantId: demoTenant.id, deletedAt: null },
  });

  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        email: 'admin@democlinic.com',
        passwordHash,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        status: 'ACTIVE',
        emailVerified: true,
        tenantId: demoTenant.id,
      },
    });
  }

  let doctorUser = await prisma.user.findFirst({
    where: { email: 'doctor@democlinic.com', tenantId: demoTenant.id, deletedAt: null },
  });

  if (!doctorUser) {
    doctorUser = await prisma.user.create({
      data: {
        email: 'doctor@democlinic.com',
        passwordHash,
        firstName: 'John',
        lastName: 'Doe',
        role: 'DOCTOR',
        status: 'ACTIVE',
        emailVerified: true,
        tenantId: demoTenant.id,
      },
    });
  }

  // Create doctor profile
  await prisma.doctorProfile.upsert({
    where: { userId: doctorUser.id },
    update: {},
    create: {
      userId: doctorUser.id,
      tenantId: demoTenant.id,
      registrationNumber: 'MD123456',
      registrationYear: 2015,
      specialization: 'General Medicine',
      qualifications: [
        { degree: 'MBBS', institution: 'Medical University', year: 2015 },
        { degree: 'MD', institution: 'Medical University', year: 2020 },
      ],
      yearsOfExperience: 8,
      languages: ['en', 'es'],
      consultationFee: 100,
      consultationDuration: 30,
      bio: 'Experienced general physician with 8 years of practice.',
    },
  });

  console.log('✅ Database seeding completed!');
  console.log('');
  console.log('📝 Demo Credentials:');
  console.log('Admin: admin@democlinic.com / password123');
  console.log('Doctor: doctor@democlinic.com / password123');
  console.log('Tenant: demo-clinic');
  console.log('Subdomain: demo.doctorapp.com');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
