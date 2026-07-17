import { BadRequestException } from '@nestjs/common';
import {
  createInvalidStatusTransitionException,
  INVALID_STATUS_TRANSITION_CODE,
} from './invalid-status-transition.exception';
import { TicketStatus } from './schemas/ticket.schema';

describe('invalid-status-transition.exception', () => {
  it('exposes the invalid transition error code', () => {
    expect(INVALID_STATUS_TRANSITION_CODE).toBe('INVALID_STATUS_TRANSITION');
  });

  it('creates a structured BadRequestException', () => {
    const exception = createInvalidStatusTransitionException(
      TicketStatus.OPEN,
      TicketStatus.CLOSED,
    );

    expect(exception).toBeInstanceOf(BadRequestException);
    expect(exception.getResponse()).toEqual({
      message: expect.stringContaining('Invalid status transition'),
      errorCode: INVALID_STATUS_TRANSITION_CODE,
      currentStatus: TicketStatus.OPEN,
      requestedStatus: TicketStatus.CLOSED,
      allowedTransitions: [TicketStatus.IN_PROGRESS, TicketStatus.CANCELLED],
    });
  });

  it('returns empty allowed transitions for terminal states', () => {
    const exception = createInvalidStatusTransitionException(
      TicketStatus.CLOSED,
      TicketStatus.OPEN,
    );

    expect(exception.getResponse()).toMatchObject({
      allowedTransitions: [],
      message: expect.stringContaining('terminal'),
    });
  });
});
