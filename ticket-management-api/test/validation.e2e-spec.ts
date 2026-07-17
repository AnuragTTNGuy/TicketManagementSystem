import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/validation.pipe';

describe('Request validation (e2e)', () => {
  let app: INestApplication<App>;
  let userId: string;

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
        name: 'Validation Tester',
        email: `validation-${Date.now()}@example.com`,
      })
      .expect(201);

    userId = userResponse.body._id;
  });

  afterAll(async () => {
    if (userId) {
      await request(app.getHttpServer()).delete(`/users/${userId}`);
    }
    await app.close();
  });

  it('rejects user creation without required fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({})
      .expect(400);

    expect(response.body.message).toBe('Validation failed');
    expect(response.body.fieldErrors.name).toBeDefined();
    expect(response.body.fieldErrors.email).toBeDefined();
  });

  it('rejects invalid user email', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Bad Email User', email: 'not-an-email' })
      .expect(400);

    expect(response.body.fieldErrors.email).toContain('valid email');
  });

  it('rejects ticket creation without required fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/tickets')
      .send({ title: 'Missing fields' })
      .expect(400);

    expect(response.body.fieldErrors.description).toBeDefined();
    expect(response.body.fieldErrors.createdBy).toBeDefined();
  });

  it('rejects ticket creation with short description', async () => {
    const response = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        title: 'Short description ticket',
        description: 'too short',
        createdBy: userId,
      })
      .expect(400);

    expect(response.body.fieldErrors.description).toContain('at least 10 characters');
  });

  it('rejects ticket creation with invalid createdBy id', async () => {
    const response = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        title: 'Invalid creator ticket',
        description: 'This ticket has an invalid creator reference',
        createdBy: 'not-a-valid-id',
      })
      .expect(400);

    expect(response.body.fieldErrors.createdBy).toContain('valid user id');
  });

  it('rejects comment creation without required fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/comments')
      .send({ message: 'Orphan comment' })
      .expect(400);

    expect(response.body.fieldErrors.ticketId).toBeDefined();
    expect(response.body.fieldErrors.createdBy).toBeDefined();
  });

  it('rejects unknown request properties', async () => {
    const response = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        title: 'Extra field ticket',
        description: 'This payload includes an unknown property',
        createdBy: userId,
        unexpectedField: true,
      })
      .expect(400);

    expect(response.body.statusCode).toBe(400);
  });
});
