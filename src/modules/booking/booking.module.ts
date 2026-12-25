import { Module } from '@nestjs/common';
import { ClassSessionModule } from '../class-session/class-session-module';
import { BookingController } from './booking.controller';
import { BookingService } from './booking.service';
import { BookingMongooseImpl } from '../../dao/mongoose/booking.mongoose.impl';
import { Connection } from 'mongoose';
import { BookingDoc, BookingSchema } from '../../model/mongoose/booking.schema';
import { getConnectionToken } from '@nestjs/mongoose';

@Module({
  imports: [ClassSessionModule],
  controllers: [BookingController],
  providers: [
    BookingService,
    {
      provide: 'BOOKING_DAO',
      useClass: BookingMongooseImpl,
    },
    {
      provide: 'BOOKING_MODEL',
      useFactory: (connection: Connection) => connection.model(BookingDoc.name, BookingSchema),
      inject: [getConnectionToken()],
    },
  ],
})
export class BookingModule {}
