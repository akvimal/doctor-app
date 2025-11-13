import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRED_MODULE_KEY } from '../decorators/require-module.decorator';

@Injectable()
export class ModuleAccessGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredModule = this.reflector.getAllAndOverride<string>(REQUIRED_MODULE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredModule) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const tenant = request.tenant;

    if (!tenant) {
      throw new ForbiddenException('Tenant context required');
    }

    const subscription = tenant.subscription;

    if (!subscription) {
      throw new ForbiddenException('No active subscription found');
    }

    // Check if module is enabled in tenant's subscription
    const enabledModules = subscription.enabledModules as any;
    const isModuleEnabled = enabledModules?.[requiredModule]?.enabled === true;

    if (!isModuleEnabled) {
      throw new ForbiddenException(
        `Module '${requiredModule}' is not enabled for this tenant. Please upgrade your subscription.`,
      );
    }

    return true;
  }
}
