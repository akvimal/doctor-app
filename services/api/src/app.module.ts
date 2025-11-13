import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// Configuration
import configuration from './config/configuration';

// Shared Modules
import { PrismaModule } from './modules/shared/prisma/prisma.module';

// Health
import { HealthModule } from './health/health.module';

// Core Modules
import { AuthModule } from './modules/core/auth/auth.module';
import { TenantsModule } from './modules/core/tenants/tenants.module';
import { UsersModule } from './modules/core/users/users.module';
import { PatientsModule } from './modules/core/patients/patients.module';

// Common
import { TenantMiddleware } from './common/middleware/tenant.middleware';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ModuleAccessGuard } from './common/guards/module-access.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 100, // 100 requests per minute
      },
    ]),

    // Shared Modules
    PrismaModule,

    // Health
    HealthModule,

    // Core Modules
    AuthModule,
    TenantsModule,
    UsersModule,
    PatientsModule,
    // AppointmentsModule, - We'll add this next
    // ConsultationsModule,
    // PrescriptionsModule,
    // BillingModule,

    // Add-on Modules (will be added later)
    // VirtualConsultingModule,
    // AiScribeModule,
    // MarketingModule,
    // PharmacyModule,
    // InternationalModule,
    // AnalyticsModule,
  ],
  providers: [
    // Global Guards
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ModuleAccessGuard,
    },

    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply tenant middleware to all routes except health/metrics
    consumer
      .apply(TenantMiddleware)
      .exclude('health', 'metrics')
      .forRoutes('*');
  }
}
