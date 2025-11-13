import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const tenantId = (request as any).tenantId;
    const userId = request.user?.id;

    const now = Date.now();

    this.logger.log(
      `Incoming ${method} ${url} | Tenant: ${tenantId || 'N/A'} | User: ${userId || 'N/A'}`,
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const responseTime = Date.now() - now;
          this.logger.log(
            `Completed ${method} ${url} | ${responseTime}ms | Tenant: ${tenantId || 'N/A'}`,
          );
        },
        error: (error) => {
          const responseTime = Date.now() - now;
          this.logger.error(
            `Failed ${method} ${url} | ${responseTime}ms | Error: ${error.message} | Tenant: ${tenantId || 'N/A'}`,
          );
        },
      }),
    );
  }
}
