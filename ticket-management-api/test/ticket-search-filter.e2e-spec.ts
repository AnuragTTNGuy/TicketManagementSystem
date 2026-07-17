import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/validation.pipe';
import { TicketStatus } from '../src/tickets/schemas/ticket.schema';

describe('Ticket search, filter, and persistence (e2e)', () => {
  let app: INestApplication<App>;
  let userId: string;
  const ticketIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();

    const userResponse = await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Search Persistence Tester',
        email: `search-persist-${Date.now()}@example.com`,
      })
      .expect(201);

    userId = userResponse.body._id;

    const tickets = [
      {
        title: 'Login page bug',
        description: 'Users cannot sign in on mobile Safari',
      },
      {
        title: 'Billing export',
        description: 'Add CSV export for finance team',
      },
      {
        title: 'Login analytics',
        description: 'Track failed login attempts',
      },
    ];

    for (const ticket of tickets) {
      const response = await request(app.getHttpServer())
        .post('/tickets')
        .send({ ...ticket, createdBy: userId })
        .expect(201);

      ticketIds.push(response.body._id);
    }

    await request(app.getHttpServer())
      .patch(`/tickets/${ticketIds[1]}/status`)
      .send({ status: TicketStatus.IN_PROGRESS })
      .expect(200);
  });

  afterAll(async () => {
    for (const ticketId of ticketIds) {
      await request(app.getHttpServer()).delete(`/tickets/${ticketId}`);
    }

    if (userId) {
      await request(app.getHttpServer()).delete(`/users/${userId}`);
    }

    await app.close();
  });

  it('filters tickets by keyword in title or description', async () => {
    const response = await request(app.getHttpServer())
      .get('/tickets')
      .query({ search: 'login' })
      .expect(200);

    expect(response.body).toHaveLength(2);
    expect(
      response.body.every((ticket: { title: string; description: string }) =>
        /login/i.test(`${ticket.title} ${ticket.description}`),
      ),
    ).toBe(true);
  });

  it('filters tickets by status', async () => {
    const response = await request(app.getHttpServer())
      .get('/tickets')
      .query({ status: TicketStatus.IN_PROGRESS })
      .expect(200);

    expect(response.body.length).toBeGreaterThanOrEqual(1);
    expect(
      response.body.every(
        (ticket: { status: string }) => ticket.status === TicketStatus.IN_PROGRESS,
      ),
    ).toBe(true);
  });

  it('combines keyword and status filters', async () => {
    const response = await request(app.getHttpServer())
      .get('/tickets')
      .query({ search: 'login', status: TicketStatus.OPEN })
      .expect(200);

    expect(response.body).toHaveLength(2);
    expect(
      response.body.every(
        (ticket: { status: string; title: string; description: string }) =>
          ticket.status === TicketStatus.OPEN &&
          /login/i.test(`${ticket.title} ${ticket.description}`),
      ),
    ).toBe(true);
  });

  it('rejects invalid status filters', async () => {
    const response = await request(app.getHttpServer())
      .get('/tickets')
      .query({ status: 'not-a-real-status' })
      .expect(400);

    expect(response.body.message).toBe('Validation failed');
    expect(response.body.fieldErrors.status).toBeDefined();
  });

  it('persists tickets in MongoDB across subsequent reads', async () => {
    const created = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        title: 'Persistence check ticket',
        description: 'This ticket should survive API restarts',
        createdBy: userId,
      })
      .expect(201);

    const persistedId = created.body._id as string;
    ticketIds.push(persistedId);

    const fetched = await request(app.getHttpServer())
      .get(`/tickets/${persistedId}`)
      .expect(200);

    expect(fetched.body.title).toBe('Persistence check ticket');

    const listed = await request(app.getHttpServer())
      .get('/tickets')
      .query({ search: 'Persistence check' })
      .expect(200);

    expect(
      listed.body.some((ticket: { _id: string }) => ticket._id === persistedId),
    ).toBe(true);
  });
});
