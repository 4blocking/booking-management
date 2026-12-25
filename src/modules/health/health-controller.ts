import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('health')
  checkHealth() {
    return { status: 'ok' };
  }

  @Get('booking/health')
  checkBookingHealth() {
    return { status: 'ok' };
  }
}
