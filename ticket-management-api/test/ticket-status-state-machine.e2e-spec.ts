import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/validation.pipe';
import { TicketStatus } from '../src/tickets/schemas/ticket.schema';

describe('Ticket status state machine (e2e)', () => {
  let app: INestApplication<App>;
  let userId: string;
  let ticketId: string;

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
        name: 'State Machine Tester',
        email: `state-machine-${Date.now()}@example.com`,
      })
      .expect(201);

    userId = userResponse.body._id;

    const ticketResponse = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        title: 'State machine integration ticket',
        description: 'Used to verify enforced lifecycle transitions',
        createdBy: userId,
      })
      .expect(201);

    ticketId = ticketResponse.body._id;
  });

  afterAll(async () => {
    if (ticketId) {
      await request(app.getHttpServer()).delete(`/tickets/${ticketId}`);
    }
    if (userId) {
      await request(app.getHttpServer()).delete(`/users/${userId}`);
    }
    await app.close();
  });

  async function expectStatusTransition(
    from: TicketStatus,
    to: TicketStatus,
    shouldSucceed: boolean,
  ) {
    const current = await request(app.getHttpServer())
      .get(`/tickets/${ticketId}`)
      .expect(200);

    expect(current.body.status).toBe(from);

    const response = await request(app.getHttpServer())
      .patch(`/tickets/${ticketId}/status`)
      .send({ status: to });

    if (shouldSucceed) {
      expect(response.status).toBe(200);
      expect(response.body.status).toBe(to);
      return;
    }

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  }

  it('allows open -> in_progress', async () => {
    await expectStatusTransition(TicketStatus.OPEN, TicketStatus.IN_PROGRESS, true);
  });

  it('allows in_progress -> resolved', async () => {
    await expectStatusTransition(
      TicketStatus.IN_PROGRESS,
      TicketStatus.RESOLVED,
      true,
    );
  });

  it('allows resolved -> closed', async () => {
    await expectStatusTransition(TicketStatus.RESOLVED, TicketStatus.CLOSED, true);
  });

  it('rejects transitions from terminal closed status', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/tickets/${ticketId}/status`)
      .send({ status: TicketStatus.OPEN });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('terminal');
    expect(response.body.errorCode).toBe('INVALID_STATUS_TRANSITION');
    expect(response.body.allowedTransitions).toEqual([]);
  });

  describe('cancellation path', () => {
    let cancellableTicketId: string;

    beforeAll(async () => {
      const ticketResponse = await request(app.getHttpServer())
        .post('/tickets')
        .send({
          title: 'Cancellable ticket',
          description: 'Used to verify cancellation transitions',
          createdBy: userId,
        })
        .expect(201);

      cancellableTicketId = ticketResponse.body._id;
    });

    afterAll(async () => {
      if (cancellableTicketId) {
        await request(app.getHttpServer()).delete(`/tickets/${cancellableTicketId}`);
      }
    });

    it('allows open -> cancelled', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/tickets/${cancellableTicketId}/status`)
        .send({ status: TicketStatus.CANCELLED });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(TicketStatus.CANCELLED);
    });

    it('rejects transitions from terminal cancelled status', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/tickets/${cancellableTicketId}/status`)
        .send({ status: TicketStatus.OPEN });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('terminal');
      expect(response.body.errorCode).toBe('INVALID_STATUS_TRANSITION');
      expect(response.body.allowedTransitions).toEqual([]);
    });

    it('allows in_progress -> cancelled', async () => {
      const ticketResponse = await request(app.getHttpServer())
        .post('/tickets')
        .send({
          title: 'In progress cancellable ticket',
          description: 'Used to verify in progress cancellation',
          createdBy: userId,
        })
        .expect(201);

      const inProgressTicketId = ticketResponse.body._id;

      await request(app.getHttpServer())
        .patch(`/tickets/${inProgressTicketId}/status`)
        .send({ status: TicketStatus.IN_PROGRESS })
        .expect(200);

      const response = await request(app.getHttpServer())
        .patch(`/tickets/${inProgressTicketId}/status`)
        .send({ status: TicketStatus.CANCELLED });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(TicketStatus.CANCELLED);

      await request(app.getHttpServer()).delete(`/tickets/${inProgressTicketId}`);
    });
  });

  describe('invalid transitions', () => {
    async function createOpenTicket() {
      const ticketResponse = await request(app.getHttpServer())
        .post('/tickets')
        .send({
          title: 'Invalid transition ticket',
          description: 'Used to verify rejected transitions',
          createdBy: userId,
        })
        .expect(201);

      return ticketResponse.body._id as string;
    }

    async function moveToStatus(id: string, status: TicketStatus) {
      await request(app.getHttpServer())
        .patch(`/tickets/${id}/status`)
        .send({ status })
        .expect(200);
    }

    it.each([
      [TicketStatus.OPEN, TicketStatus.RESOLVED],
      [TicketStatus.OPEN, TicketStatus.CLOSED],
      [TicketStatus.IN_PROGRESS, TicketStatus.OPEN],
      [TicketStatus.RESOLVED, TicketStatus.CANCELLED],
    ] as const)(
      'rejects invalid transition %s -> %s',
      async (from, to) => {
        const ticketUnderTest = await createOpenTicket();

        try {
          if (from === TicketStatus.IN_PROGRESS) {
            await moveToStatus(ticketUnderTest, TicketStatus.IN_PROGRESS);
          }

          if (from === TicketStatus.RESOLVED) {
            await moveToStatus(ticketUnderTest, TicketStatus.IN_PROGRESS);
            await moveToStatus(ticketUnderTest, TicketStatus.RESOLVED);
          }

          const current = await request(app.getHttpServer())
            .get(`/tickets/${ticketUnderTest}`)
            .expect(200);

          expect(current.body.status).toBe(from);

          const response = await request(app.getHttpServer())
            .patch(`/tickets/${ticketUnderTest}/status`)
            .send({ status: to });

          expect(response.status).toBe(400);
          expect(response.body.message).toContain('Invalid status transition');
          expect(response.body.errorCode).toBe('INVALID_STATUS_TRANSITION');
          expect(response.body.currentStatus).toBe(from);
          expect(response.body.requestedStatus).toBe(to);
          expect(Array.isArray(response.body.allowedTransitions)).toBe(true);
        } finally {
          await request(app.getHttpServer()).delete(`/tickets/${ticketUnderTest}`);
        }
      },
    );
  });

  describe('status bypass prevention', () => {
    let bypassTicketId: string;

    beforeAll(async () => {
      const ticketResponse = await request(app.getHttpServer())
        .post('/tickets')
        .send({
          title: 'Status bypass ticket',
          description: 'Used to verify status cannot be set directly',
          createdBy: userId,
        })
        .expect(201);

      bypassTicketId = ticketResponse.body._id;
    });

    afterAll(async () => {
      if (bypassTicketId) {
        await request(app.getHttpServer()).delete(`/tickets/${bypassTicketId}`);
      }
    });

    it('rejects setting status on ticket creation', async () => {
      const response = await request(app.getHttpServer())
        .post('/tickets')
        .send({
          title: 'Illegal status on create',
          description: 'Status must not be set during creation',
          createdBy: userId,
          status: TicketStatus.CLOSED,
        })
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });

    it('rejects status updates through the general ticket patch endpoint', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/tickets/${bypassTicketId}`)
        .send({ status: TicketStatus.CLOSED });

      expect(response.status).toBe(400);
      expect(response.body.statusCode).toBe(400);
    });

    it('rejects no-op status transitions', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/tickets/${bypassTicketId}/status`)
        .send({ status: TicketStatus.OPEN });

      expect(response.status).toBe(400);
      expect(response.body.errorCode).toBe('INVALID_STATUS_TRANSITION');
      expect(response.body.message).toContain('already');
    });
  });
});
