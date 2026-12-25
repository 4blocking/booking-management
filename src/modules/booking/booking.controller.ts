import { Controller, Post, Get, UseInterceptors, Param, Query, Body } from '@nestjs/common';
import { BookingService } from './booking.service';
import { Booking, BookingDto } from '../../model/api/booking';
import { BookingCreateJoi } from '../../model/joi/booking/booking-create.joi';
import { BookingListJoi } from '../../model/joi/booking/booking-list.joi';
import { LocationInterceptor } from '../../api/interceptors/location.interceptor';
import { TotalCountInterceptor } from '../../api/interceptors/total-count.interceptor';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  @UseInterceptors(LocationInterceptor)
  async createBooking(
    @Body({ schema: BookingCreateJoi }) bookingDto: BookingDto,
  ): Promise<Booking> {
    return await this.bookingService.createBooking(bookingDto);
  }

  @Get(':id')
  async getBooking(@Param('id') id: string): Promise<Booking> {
    return await this.bookingService.getBooking(id);
  }

  @Get()
  @UseInterceptors(TotalCountInterceptor)
  async listBookings(
    @Query({ schema: BookingListJoi }) query: { limit: number; offset: number },
  ): Promise<{ items: Booking[]; totalCount: number }> {
    return await this.bookingService.listBookings(query.limit, query.offset);
  }
}
