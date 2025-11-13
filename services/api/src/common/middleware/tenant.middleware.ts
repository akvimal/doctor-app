import { Injectable, NestMiddleware, BadRequestException, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '@/modules/shared/prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let tenantId: string | null = null;

    // Method 1: Extract from JWT token (if authenticated)
    const user = (req as any).user;
    if (user?.tenantId) {
      tenantId = user.tenantId;
    }

    // Method 2: Extract from subdomain (e.g., clinic1.doctorapp.com)
    if (!tenantId) {
      const host = req.get('host') || '';
      const subdomain = this.extractSubdomain(host);

      if (subdomain) {
        // Look up tenant by subdomain
        const tenant = await this.prisma.tenant.findUnique({
          where: { subdomain },
          select: { id: true, status: true, deletedAt: true },
        });

        if (tenant && !tenant.deletedAt) {
          if (tenant.status !== 'ACTIVE' && tenant.status !== 'TRIAL') {
            throw new BadRequestException(
              `Tenant account is ${tenant.status.toLowerCase()}`,
            );
          }
          tenantId = tenant.id;
        } else if (subdomain !== 'api' && subdomain !== 'www') {
          // Only throw error if it's not a system subdomain
          throw new NotFoundException('Tenant not found');
        }
      }
    }

    // Method 3: Extract from custom header (for testing/development)
    // Header can contain either tenant ID (UUID) or tenant slug
    if (!tenantId && req.headers['x-tenant-id']) {
      const headerValue = req.headers['x-tenant-id'] as string;

      // Check if it's a UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (uuidRegex.test(headerValue)) {
        // It's a UUID, use it directly
        tenantId = headerValue;
      } else {
        // It's a slug, look up the tenant
        const tenant = await this.prisma.tenant.findUnique({
          where: { slug: headerValue },
          select: { id: true, status: true, deletedAt: true },
        });

        if (tenant && !tenant.deletedAt) {
          if (tenant.status !== 'ACTIVE' && tenant.status !== 'TRIAL') {
            throw new BadRequestException(
              `Tenant account is ${tenant.status.toLowerCase()}`,
            );
          }
          tenantId = tenant.id;
        } else {
          throw new NotFoundException(`Tenant '${headerValue}' not found`);
        }
      }
    }

    // Set tenant context globally (used by Prisma middleware)
    if (tenantId) {
      (global as any).tenantContext = {
        tenantId,
        timestamp: Date.now(),
      };

      // Also attach to request for easy access
      (req as any).tenantId = tenantId;

      // Load full tenant details and attach to request
      const tenant = await this.prisma.tenant.findUnique({
        where: { id: tenantId },
        include: {
          subscription: {
            include: {
              plan: true,
            },
          },
        },
      });

      if (tenant) {
        (req as any).tenant = tenant;
      }
    }

    next();
  }

  private extractSubdomain(host: string): string | null {
    // Remove port if present
    host = host.split(':')[0];

    // Split by dots
    const parts = host.split('.');

    // If localhost or IP, no subdomain
    if (host === 'localhost' || host.match(/^\d+\.\d+\.\d+\.\d+$/)) {
      return null;
    }

    // If only domain.com (2 parts), no subdomain
    if (parts.length <= 2) {
      return null;
    }

    // Return first part as subdomain
    return parts[0];
  }
}
