import { ArgumentMetadata } from '@nestjs/common';
import { createValidationPipe } from './validation.pipe';
import { CreateUserDto } from '../users/dto/user.dto';
import { CreateTicketDto } from '../tickets/dto/ticket.dto';

describe('createValidationPipe', () => {
  const pipe = createValidationPipe();

  it('creates a validation pipe', () => {
    expect(pipe).toBeDefined();
    expect(pipe).toBeInstanceOf(Object);
  });

  it('returns structured field errors for invalid payloads', async () => {
    const metadata: ArgumentMetadata = {
      type: 'body',
      metatype: CreateUserDto,
      data: '',
    };

    await expect(pipe.transform({}, metadata)).rejects.toMatchObject({
      response: {
        message: 'Validation failed',
        fieldErrors: {
          name: expect.any(String),
          email: expect.any(String),
        },
      },
    });
  });

  it('rejects unknown properties', async () => {
    const metadata: ArgumentMetadata = {
      type: 'body',
      metatype: CreateTicketDto,
      data: '',
    };

    await expect(
      pipe.transform(
        {
          title: 'Valid title',
          description: 'Valid description long enough',
          createdBy: '507f1f77bcf86cd799439011',
          unexpectedField: true,
        },
        metadata,
      ),
    ).rejects.toMatchObject({
      response: {
        message: 'Validation failed',
        fieldErrors: {
          unexpectedField: expect.stringContaining('should not exist'),
        },
      },
    });
  });
});
