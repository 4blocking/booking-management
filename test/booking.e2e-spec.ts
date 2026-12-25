/**
 * End-to-end tests for class sessions + bookings.
 *
 * Each run starts its own in-memory MongoDB replica set (so transactions work)
 * and boots the real Nest app against it. No Docker or running app needed.
 * Run with: npm run test:e2e
 */
import { Test } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import request from 'supertest';
import { BookingDao } from '../src/dao/booking.dao.interface';

// The first run downloads a MongoDB binary, which can take a while.
jest.setTimeout(180_000);

interface ClassSessionBody {
  id: string;
  href: string;
  capacity: number;
  bookedCount: number;
}

interface BookingBody {
  id: string;
  href: string;
  '@type': string;
  status: string;
  classSession: { id: string; href: string; '@referredType': string };
  relatedParty: { name: string; role: string; '@referredType': string }[];
}

describe('Bookings (e2e)', () => {
  let replSet: MongoMemoryReplSet;
  let app: NestExpressApplication;

  beforeAll(async () => {
    replSet = await MongoMemoryReplSet.create({
      replSet: { count: 1, storageEngine: 'wiredTiger' },
    });

    // Point the app at the in-memory database. These win over values in .env.
    process.env.MONGO_URI = replSet.getUri();
    process.env.API_URL = 'http://localhost:3000';
    process.env.LOG_LEVEL = 'error';

    // Imported here, after the env vars are set, so the app reads them.
    const { AppModule } = await import('../src/modules/application.module');
    const { appConfiguration } = await import('../src/appconfig');

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    appConfiguration(app); // same global pipe as the real app
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await replSet?.stop();
  });

  // ---------- helpers ----------

  const api = () => request(app.getHttpServer());

  async function createSession(capacity: number): Promise<ClassSessionBody> {
    const res = await api()
      .post('/classSession')
      .send({ name: 'Yoga', instructor: 'Ana', startTime: '2026-12-01T18:00:00Z', capacity })
      .expect(201);
    return res.body as ClassSessionBody;
  }

  async function getSession(id: string): Promise<ClassSessionBody> {
    const res = await api().get(`/classSession/${id}`).expect(200);
    return res.body as ClassSessionBody;
  }

  function book(classSessionId: string, customerName = 'Ana') {
    return api().post('/booking').send({ classSessionId, customerName });
  }

  // ---------- tests ----------

  it('books seats until the session is full, then returns 409', async () => {
    const session = await createSession(2);

    const first = await book(session.id).expect(201);
    const booking = first.body as BookingBody;
    expect(first.headers.location).toBe(booking.href);
    expect(booking['@type']).toBe('Booking');
    expect(booking.status).toBe('confirmed');
    expect(booking.classSession).toEqual({
      id: session.id,
      href: session.href,
      '@referredType': 'ClassSession',
    });
    expect(booking.relatedParty).toEqual([
      { name: 'Ana', role: 'Customer', '@referredType': 'Individual' },
    ]);

    await book(session.id).expect(201);
    await book(session.id).expect(409);

    expect((await getSession(session.id)).bookedCount).toBe(2);
  });

  it('returns 404 for an invalid or unknown class session id', async () => {
    await book('does-not-exist').expect(404);
    await book('507f1f77bcf86cd799439011').expect(404);
  });

  it('rejects missing and unexpected fields with 400', async () => {
    const session = await createSession(5);
    await api().post('/booking').send({ classSessionId: session.id }).expect(400);
    await api()
      .post('/booking')
      .send({ classSessionId: session.id, customerName: 'Ana', status: 'cancelled' })
      .expect(400);

    expect((await getSession(session.id)).bookedCount).toBe(0);
  });

  it('fetches a booking by id and lists bookings with count headers', async () => {
    const session = await createSession(5);
    const created = (await book(session.id, 'Maria').expect(201)).body as BookingBody;

    const fetched = await api().get(`/booking/${created.id}`).expect(200);
    expect(fetched.body).toEqual(created);

    await api().get('/booking/507f1f77bcf86cd799439011').expect(404);

    const list = await api().get('/booking?limit=1').expect(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body).toHaveLength(1);
    expect(list.headers['x-result-count']).toBe('1');
    expect(Number(list.headers['x-total-count'])).toBeGreaterThanOrEqual(1);

    await api().get('/booking?limit=500').expect(400);
  });

  it('rolls the seat back when saving the booking fails (transaction)', async () => {
    const session = await createSession(5);

    // Make the booking insert fail once, after the seat was already reserved.
    const bookingDao = app.get<BookingDao>('BOOKING_DAO');
    const spy = jest
      .spyOn(bookingDao, 'create')
      .mockRejectedValueOnce(new Error('simulated database failure'));

    await book(session.id).expect(500);
    spy.mockRestore();

    // Without the transaction this would be 1: a seat taken with no booking.
    expect((await getSession(session.id)).bookedCount).toBe(0);
  });

  it('never overbooks when 25 people book 20 seats at the same moment', async () => {
    const session = await createSession(20);

    const responses = await Promise.all(
      Array.from({ length: 25 }, (_, i) => book(session.id, `Customer ${i}`)),
    );
    const statuses = responses.map((res) => res.status);

    expect(statuses.filter((s) => s === 201)).toHaveLength(20);
    expect(statuses.filter((s) => s === 409)).toHaveLength(5);
    expect((await getSession(session.id)).bookedCount).toBe(20);
  });
});
