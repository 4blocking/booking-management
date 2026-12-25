import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';

@Injectable()
export class LocationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<{ href: string }> {
    return next.handle().pipe(
      map((data: { href: string }) => {
        const response = context.switchToHttp().getResponse<Response>();
        response.setHeader('Location', data.href);
        return data;
      }),
    );
  }
}
