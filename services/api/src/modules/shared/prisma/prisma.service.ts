import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(private configService: ConfigService) {
    super({
      datasources: {
        db: {
          url: configService.get('database.url'),
        },
      },
      log: [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
      ],
    });

    // Log queries in development
    if (configService.get('nodeEnv') === 'development') {
      // @ts-ignore - Prisma query event types
      this.$on('query', (e: any) => {
        this.logger.debug(`Query: ${e.query}`);
        this.logger.debug(`Duration: ${e.duration}ms`);
      });
    }

    // Multi-tenant middleware - automatically filter by tenant_id
    this.$use(async (params, next) => {
      // Get tenant context from async local storage (set by TenantMiddleware)
      const tenantId = (global as any).tenantContext?.tenantId;

      if (tenantId && params.model && this.shouldFilterByTenant(params.model)) {
        // Add tenant filter to all queries
        if (params.action === 'findUnique' || params.action === 'findFirst') {
          params.args.where = { ...params.args.where, tenantId };
        }

        if (params.action === 'findMany') {
          if (params.args.where) {
            if (params.args.where.tenantId === undefined) {
              params.args.where.tenantId = tenantId;
            }
          } else {
            params.args.where = { tenantId };
          }
        }

        if (params.action === 'create') {
          if (params.args.data) {
            params.args.data.tenantId = tenantId;
          }
        }

        if (params.action === 'createMany' && Array.isArray(params.args.data)) {
          params.args.data = params.args.data.map((item: any) => ({
            ...item,
            tenantId,
          }));
        }

        if (params.action === 'update') {
          params.args.where = { ...params.args.where, tenantId };
        }

        if (params.action === 'updateMany') {
          if (params.args.where) {
            params.args.where.tenantId = tenantId;
          } else {
            params.args.where = { tenantId };
          }
        }

        if (params.action === 'delete') {
          params.args.where = { ...params.args.where, tenantId };
        }

        if (params.action === 'deleteMany') {
          if (params.args.where) {
            params.args.where.tenantId = tenantId;
          } else {
            params.args.where = { tenantId };
          }
        }
      }

      return next(params);
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Database connected successfully');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }

  /**
   * Determine if model should be filtered by tenant
   * Some models like Module, SubscriptionPlan are global
   */
  private shouldFilterByTenant(model: string | undefined): boolean {
    if (!model) return false;

    const globalModels = [
      'Tenant',
      'Module',
      'SubscriptionPlan',
      'TenantSubscription',
      // Add other global models here
    ];

    return !globalModels.includes(model);
  }

  /**
   * Enable global query (bypass tenant filtering)
   * Use with caution - only for admin operations
   */
  async enableGlobalQuery<T>(callback: () => Promise<T>): Promise<T> {
    const originalTenantId = (global as any).tenantContext?.tenantId;

    try {
      // Temporarily remove tenant context
      if ((global as any).tenantContext) {
        delete (global as any).tenantContext.tenantId;
      }

      return await callback();
    } finally {
      // Restore tenant context
      if ((global as any).tenantContext && originalTenantId) {
        (global as any).tenantContext.tenantId = originalTenantId;
      }
    }
  }

  /**
   * Clean disconnected clients (useful for serverless)
   */
  async cleanupConnections() {
    await this.$disconnect();
    await this.$connect();
  }
}
