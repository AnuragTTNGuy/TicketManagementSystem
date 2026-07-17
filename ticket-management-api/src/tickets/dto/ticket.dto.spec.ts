import { getFieldErrors, validateDto } from '../../test/validate-dto';
import {
  CreateTicketDto,
  ListTicketsQueryDto,
  UpdateTicketDto,
  UpdateTicketStatusDto,
} from './ticket.dto';

const validUserId = '507f1f77bcf86cd799439011';

describe('CreateTicketDto', () => {
  it('accepts valid input', async () => {
    const errors = await validateDto(CreateTicketDto, {
      title: 'Login issue',
      description: 'Users cannot sign in to the app',
      createdBy: validUserId,
      priority: 'high',
    });

    expect(errors).toHaveLength(0);
  });

  it('requires title, description, and createdBy', async () => {
    const fieldErrors = getFieldErrors(await validateDto(CreateTicketDto, {}));

    expect(fieldErrors.title).toBeDefined();
    expect(fieldErrors.description).toBeDefined();
    expect(fieldErrors.createdBy).toBeDefined();
  });

  it('rejects short descriptions', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(CreateTicketDto, {
        title: 'Login issue',
        description: 'short',
        createdBy: validUserId,
      }),
    );

    expect(fieldErrors.description).toContain('at least 10 characters');
  });

  it('allows empty assignee without mongo id validation', async () => {
    const errors = await validateDto(CreateTicketDto, {
      title: 'Login issue',
      description: 'Users cannot sign in to the app',
      createdBy: validUserId,
      assignedTo: '',
    });

    expect(errors).toHaveLength(0);
  });
});

describe('UpdateTicketDto', () => {
  it('accepts partial updates', async () => {
    const errors = await validateDto(UpdateTicketDto, {
      priority: 'urgent',
    });

    expect(errors).toHaveLength(0);
  });

  it('rejects empty title', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(UpdateTicketDto, { title: '' }),
    );

    expect(fieldErrors.title).toContain('cannot be empty');
  });
});

describe('UpdateTicketStatusDto', () => {
  it('requires a valid status', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(UpdateTicketStatusDto, { status: 'invalid-status' }),
    );

    expect(fieldErrors.status).toContain('valid ticket status');
  });

  it('accepts valid status values', async () => {
    const errors = await validateDto(UpdateTicketStatusDto, {
      status: 'in_progress',
    });

    expect(errors).toHaveLength(0);
  });
});

describe('ListTicketsQueryDto', () => {
  it('accepts optional filters', async () => {
    const errors = await validateDto(ListTicketsQueryDto, {
      search: 'login',
      status: 'open',
    });

    expect(errors).toHaveLength(0);
  });

  it('rejects invalid status filters', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(ListTicketsQueryDto, { status: 'not-a-status' }),
    );

    expect(fieldErrors.status).toContain('valid ticket status');
  });
});
