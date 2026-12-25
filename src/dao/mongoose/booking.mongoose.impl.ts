import { Inject, Injectable } from '@nestjs/common';
import { BookingDao, CreateBookingDaoInput } from '../booking.dao.interface';
import { Model, isValidObjectId, Types } from 'mongoose';
import { BookingDoc } from '../../model/mongoose/booking.schema';
import { ConfigService } from '@nestjs/config';
import { Booking } from '../../model/api/booking';
import { ClientSession } from 'mongoose';

@Injectable()
export class BookingMongooseImpl implements BookingDao {
  constructor(
    @Inject('BOOKING_MODEL') private readonly model: Model<BookingDoc>,
    private readonly configService: ConfigService,
  ) {}

  async create(bookingDaoInput: CreateBookingDaoInput, session?: ClientSession): Promise<Booking> {
    const _id = new Types.ObjectId();
    const apiUrl = this.configService.get<string>('API_URL');
    const bookingDoc = {
      _id,
      ...bookingDaoInput,
      href: `${apiUrl}/booking/${_id.toString()}`,
    };
    const created = await new this.model(bookingDoc).save({ session });

    const createdObject = created.toObject<Booking>();

    return createdObject;
  }

  async findById(id: string): Promise<Booking | null> {
    const valid = isValidObjectId(id);
    if (!valid) {
      return null;
    }

    const bookingDoc = await this.model.findById(id).exec();
    if (!bookingDoc) {
      return null;
    }

    const bookingObject = bookingDoc.toObject<Booking>();
    return bookingObject;
  }

  async list(limit: number, offset: number): Promise<{ items: Booking[]; totalCount: number }> {
    const bookingDocs = await this.model
      .find()
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .exec();

    const totalCount = await this.model.countDocuments().exec();

    const bookings = bookingDocs.map((booking) => booking.toObject<Booking>());

    return { items: bookings, totalCount: totalCount };
  }
}
