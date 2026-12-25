import { BookingStatusEnum } from '../utils/constants';
import { ClassSessionRef, RelatedPartyRef, Booking } from '../model/api/booking';
import { ClientSession } from 'mongoose';

export interface CreateBookingDaoInput {
  status: BookingStatusEnum;
  classSession: ClassSessionRef;
  relatedParty: RelatedPartyRef[];
}

export interface BookingDao {
  create(bookingDaoInput: CreateBookingDaoInput, session?: ClientSession): Promise<Booking>;

  findById(id: string): Promise<Booking | null>;

  list(limit: number, offset: number): Promise<{ items: Booking[]; totalCount: number }>;
}
