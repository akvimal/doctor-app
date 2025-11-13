import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CurrentTenant } from '@/common/decorators/current-tenant.decorator';

@ApiTags('tenants')
@ApiBearerAuth('JWT-auth')
@Controller('tenants')
export class TenantsController {
  constructor(private tenantsService: TenantsService) {}

  @Get('current')
  async getCurrentTenant(@CurrentTenant() tenant: any) {
    return tenant;
  }
}
