import { getFieldErrors, validateDto } from '../../test/validate-dto';
import { CreateCommentDto, UpdateCommentDto } from './comment.dto';

const validId = '507f1f77bcf86cd799439011';

describe('CreateCommentDto', () => {
  it('accepts valid input', async () => {
    const errors = await validateDto(CreateCommentDto, {
      ticketId: validId,
      message: 'Working on this now',
      createdBy: validId,
    });

    expect(errors).toHaveLength(0);
  });

  it('requires ticketId, message, and createdBy', async () => {
    const fieldErrors = getFieldErrors(await validateDto(CreateCommentDto, {}));

    expect(fieldErrors.ticketId).toBeDefined();
    expect(fieldErrors.message).toBeDefined();
    expect(fieldErrors.createdBy).toBeDefined();
  });

  it('rejects messages longer than 2000 characters', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(CreateCommentDto, {
        ticketId: validId,
        message: 'a'.repeat(2001),
        createdBy: validId,
      }),
    );

    expect(fieldErrors.message).toContain('at most 2000 characters');
  });
});

describe('UpdateCommentDto', () => {
  it('accepts a valid message update', async () => {
    const errors = await validateDto(UpdateCommentDto, {
      message: 'Updated comment',
    });

    expect(errors).toHaveLength(0);
  });

  it('rejects empty message updates', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(UpdateCommentDto, { message: '' }),
    );

    expect(fieldErrors.message).toContain('cannot be empty');
  });
});
