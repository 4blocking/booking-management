import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';

@Injectable()
export class TotalCountInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown[]> {
    return next.handle().pipe(
      map((data: { items: unknown[]; totalCount: number }) => {
        const response = context.switchToHttp().getResponse<Response>();
        const totalCount = data.totalCount;
        const resultCount = data.items.length;
        response.setHeader('X-Total-Count', totalCount.toString());
        response.setHeader('X-Result-Count', resultCount.toString());
        response.setHeader('Access-Control-Expose-Headers', 'X-Total-Count, X-Result-Count');
        return data.items;
      }),
    );
  }
}
