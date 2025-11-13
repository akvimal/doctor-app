import { SetMetadata } from '@nestjs/common';

export const REQUIRED_MODULE_KEY = 'requiredModule';
export const RequireModule = (moduleName: string) =>
  SetMetadata(REQUIRED_MODULE_KEY, moduleName);
