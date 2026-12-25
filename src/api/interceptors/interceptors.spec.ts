import { CallHandler, ExecutionContext } from '@nestjs/common';
import { firstValueFrom, of } from 'rxjs';
import { LocationInterceptor } from './location.interceptor';
import { TotalCountInterceptor } from './total-count.interceptor';

// Fakes for what Nest normally hands an interceptor.
function fakeContext(response: { setHeader: jest.Mock }): ExecutionContext {
  return {
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ExecutionContext;
}

function controllerReturning(value: unknown): CallHandler {
  return { handle: () => of(value) };
}

describe('LocationInterceptor', () => {
  it('sets Location to the resource href and passes the body through unchanged', async () => {
    const response = { setHeader: jest.fn() };
    const body = { id: '1', href: 'http://localhost:3000/booking/1', name: 'x' };

    const result = await firstValueFrom(
      new LocationInterceptor().intercept(fakeContext(response), controllerReturning(body)),
    );

    expect(result).toBe(body);
    expect(response.setHeader).toHaveBeenCalledWith('Location', body.href);
  });
});

describe('TotalCountInterceptor', () => {
  it('moves the counts into headers and returns only the items', async () => {
    const response = { setHeader: jest.fn() };

    const result = await firstValueFrom(
      new TotalCountInterceptor().intercept(
        fakeContext(response),
        controllerReturning({ items: ['a', 'b'], totalCount: 7 }),
      ),
    );

    expect(result).toEqual(['a', 'b']);
    expect(response.setHeader).toHaveBeenCalledWith('X-Total-Count', '7');
    expect(response.setHeader).toHaveBeenCalledWith('X-Result-Count', '2');
    expect(response.setHeader).toHaveBeenCalledWith(
      'Access-Control-Expose-Headers',
      'X-Total-Count, X-Result-Count',
    );
  });
});
