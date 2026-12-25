import { ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { ClientSession } from 'mongoose';
import { ClassSessionService } from './class-session-service';
import { ClassSessionDao } from '../../dao/class-session.dao.interface';
import { ClassSession } from '../../model/api/class-session';

const yoga: ClassSession = {
  id: '6745ab000000000000000001',
  href: 'http://localhost:3000/classSession/6745ab000000000000000001',
  '@type': 'ClassSession',
  name: 'Yoga',
  instructor: 'Ana',
  startTime: '2026-12-01T18:00:00.000Z',
  capacity: 20,
  bookedCount: 5,
};

describe('ClassSessionService', () => {
  let dao: jest.Mocked<ClassSessionDao>;
  let service: ClassSessionService;
  // Any object works: the service only passes the session along to the DAO.
  const session = {} as ClientSession;

  beforeAll(() => {
    Logger.overrideLogger(false); // keep test output quiet
  });

  beforeEach(() => {
    // A fake DAO: every method is a jest mock we control per test.
    dao = { create: jest.fn(), findById: jest.fn(), list: jest.fn(), reserveSeat: jest.fn() };
    // No Nest, no database: just the class with its dependency handed in.
    service = new ClassSessionService(dao);
  });

  describe('reserveSeat', () => {
    it('returns the updated session when the DAO reserved a seat', async () => {
      dao.reserveSeat.mockResolvedValue({ ...yoga, bookedCount: 6 });

      const result = await service.reserveSeat(yoga.id, session);

      expect(result.bookedCount).toBe(6);
      expect(dao.reserveSeat).toHaveBeenCalledWith(yoga.id, session);
      expect(dao.findById).not.toHaveBeenCalled();
    });

    it('throws 404 when nothing was reserved and the session does not exist', async () => {
      dao.reserveSeat.mockResolvedValue(null);
      dao.findById.mockResolvedValue(null);

      await expect(service.reserveSeat(yoga.id, session)).rejects.toThrow(NotFoundException);
      expect(dao.findById).toHaveBeenCalledWith(yoga.id, session);
    });

    it('throws 409 when nothing was reserved but the session exists (it is full)', async () => {
      dao.reserveSeat.mockResolvedValue(null);
      dao.findById.mockResolvedValue({ ...yoga, bookedCount: 20 });

      await expect(service.reserveSeat(yoga.id, session)).rejects.toThrow(ConflictException);
    });
  });

  describe('getClassSession', () => {
    it('returns the session when it exists', async () => {
      dao.findById.mockResolvedValue(yoga);
      await expect(service.getClassSession(yoga.id)).resolves.toEqual(yoga);
    });

    it('throws 404 when it does not exist', async () => {
      dao.findById.mockResolvedValue(null);
      await expect(service.getClassSession('missing')).rejects.toThrow(NotFoundException);
    });
  });
});
