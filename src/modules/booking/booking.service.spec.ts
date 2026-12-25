import { ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { ClientSession, Connection } from 'mongoose';
import { BookingService } from './booking.service';
import { BookingDao } from '../../dao/booking.dao.interface';
import { ClassSessionService } from '../class-session/class-session-service';
import { Booking } from '../../model/api/booking';
import { ClassSession } from '../../model/api/class-session';
import { BookingStatusEnum } from '../../utils/constants';

const reservedSession: ClassSession = {
  id: '6745ab000000000000000001',
  href: 'http://localhost:3000/classSession/6745ab000000000000000001',
  '@type': 'ClassSession',
  name: 'Yoga',
  instructor: 'Ana',
  startTime: '2026-12-01T18:00:00.000Z',
  capacity: 20,
  bookedCount: 6,
};

const savedBooking: Booking = {
  id: '6745ab000000000000000099',
  href: 'http://localhost:3000/booking/6745ab000000000000000099',
  '@type': 'Booking',
  status: BookingStatusEnum.Confirmed,
  classSession: {
    id: reservedSession.id,
    href: reservedSession.href,
    '@referredType': 'ClassSession',
  },
  relatedParty: [{ name: 'Ana', role: 'Customer', '@referredType': 'Individual' }],
};

describe('BookingService', () => {
  let bookingDao: jest.Mocked<BookingDao>;
  let classSessionService: { reserveSeat: jest.Mock };
  let mongoSession: { withTransaction: jest.Mock; endSession: jest.Mock };
  let service: BookingService;

  beforeAll(() => {
    Logger.overrideLogger(false);
  });

  beforeEach(() => {
    bookingDao = { create: jest.fn(), findById: jest.fn(), list: jest.fn() };
    classSessionService = { reserveSeat: jest.fn() };

    // A fake Mongo session: withTransaction just runs the callback, like a
    // transaction that never needs a retry. The real one is covered by e2e tests.
    mongoSession = {
      withTransaction: jest.fn(async (callback: () => Promise<void>) => {
        await callback();
      }),
      endSession: jest.fn(),
    };
    const connection = { startSession: jest.fn().mockResolvedValue(mongoSession) };

    service = new BookingService(
      bookingDao,
      connection as unknown as Connection,
      classSessionService as unknown as ClassSessionService,
    );
  });

  describe('createBooking', () => {
    it('reserves a seat, builds the TMF booking and saves it in the same session', async () => {
      classSessionService.reserveSeat.mockResolvedValue(reservedSession);
      bookingDao.create.mockResolvedValue(savedBooking);

      const result = await service.createBooking({
        classSessionId: reservedSession.id,
        customerName: 'Ana',
      });

      expect(result).toEqual(savedBooking);
      expect(classSessionService.reserveSeat).toHaveBeenCalledWith(
        reservedSession.id,
        mongoSession,
      );
      expect(bookingDao.create).toHaveBeenCalledWith(
        {
          status: BookingStatusEnum.Confirmed,
          classSession: {
            id: reservedSession.id,
            href: reservedSession.href,
            '@referredType': 'ClassSession',
          },
          relatedParty: [{ name: 'Ana', role: 'Customer', '@referredType': 'Individual' }],
        },
        mongoSession as unknown as ClientSession,
      );
      expect(mongoSession.endSession).toHaveBeenCalledTimes(1);
    });

    it('does not save a booking when the session is full, and still ends the session', async () => {
      classSessionService.reserveSeat.mockRejectedValue(new ConflictException('full'));

      await expect(
        service.createBooking({ classSessionId: reservedSession.id, customerName: 'Ana' }),
      ).rejects.toThrow(ConflictException);

      expect(bookingDao.create).not.toHaveBeenCalled();
      expect(mongoSession.endSession).toHaveBeenCalledTimes(1);
    });

    it('lets a save failure through, and still ends the session', async () => {
      classSessionService.reserveSeat.mockResolvedValue(reservedSession);
      bookingDao.create.mockRejectedValue(new Error('database down'));

      await expect(
        service.createBooking({ classSessionId: reservedSession.id, customerName: 'Ana' }),
      ).rejects.toThrow('database down');

      expect(mongoSession.endSession).toHaveBeenCalledTimes(1);
    });
  });

  describe('getBooking', () => {
    it('throws 404 when the booking does not exist', async () => {
      bookingDao.findById.mockResolvedValue(null);
      await expect(service.getBooking('missing')).rejects.toThrow(NotFoundException);
    });
  });
});
