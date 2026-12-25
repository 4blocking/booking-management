import {
  Injectable,
  Inject,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { Booking, BookingDto, ClassSessionRef, RelatedPartyRef } from '../../model/api/booking';
import { BookingDao, CreateBookingDaoInput } from '../../dao/booking.dao.interface';
import { ClassSessionService } from '../class-session/class-session-service';
import { BookingStatusEnum } from '../../utils/constants';
import { Connection } from 'mongoose';
import { InjectConnection } from '@nestjs/mongoose';

@Injectable()
export class BookingService {
  private readonly logger = new Logger(BookingService.name);

  constructor(
    @Inject('BOOKING_DAO') private readonly bookingDao: BookingDao,
    @InjectConnection() private readonly mongooseConnection: Connection,
    private readonly classSessionService: ClassSessionService,
  ) {}

  async createBooking(bookingDto: BookingDto): Promise<Booking> {
    this.logger.debug('Entering createBooking in BookingService...');
    const relatedPartyRef: RelatedPartyRef[] = [
      {
        '@referredType': 'Individual',
        name: bookingDto.customerName,
        role: 'Customer',
      },
    ];
    const session = await this.mongooseConnection.startSession();
    try {
      let createdBooking: Booking | undefined;
      await session.withTransaction(async () => {
        const classSession = await this.classSessionService.reserveSeat(
          bookingDto.classSessionId,
          session,
        );
        this.logger.debug(`Reserved seat for booking ${bookingDto.classSessionId}`);
        const classSessionRef: ClassSessionRef = {
          id: classSession.id,
          href: classSession.href,
          '@referredType': classSession['@type'],
        };

        const status = BookingStatusEnum.Confirmed;
        const bookingDaoInput: CreateBookingDaoInput = {
          status: status,
          classSession: classSessionRef,
          relatedParty: relatedPartyRef,
        };
        createdBooking = await this.bookingDao.create(bookingDaoInput, session);
      });
      if (!createdBooking) {
        throw new InternalServerErrorException('Booking was not created');
      }
      return createdBooking;
    } finally {
      await session.endSession();
    }
  }

  async getBooking(bookingId: string): Promise<Booking> {
    this.logger.debug(`Entering getBooking with id ${bookingId} in BookingService...`);
    const retrievedBooking = await this.bookingDao.findById(bookingId);
    if (!retrievedBooking) {
      throw new NotFoundException(`Booking with id ${bookingId} not found`);
    }
    return retrievedBooking;
  }

  async listBookings(
    limit: number,
    offset: number,
  ): Promise<{ items: Booking[]; totalCount: number }> {
    return await this.bookingDao.list(limit, offset);
  }
}
