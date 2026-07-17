import { BadRequestException } from '@nestjs/common';
import { TicketStatus } from './schemas/ticket.schema';
import {
  getAllowedTransitions,
  getTransitionErrorMessage,
} from './ticket-state-machine';

export const INVALID_STATUS_TRANSITION_CODE = 'INVALID_STATUS_TRANSITION';

export interface InvalidStatusTransitionBody {
  message: string;
  errorCode: typeof INVALID_STATUS_TRANSITION_CODE;
  currentStatus: TicketStatus;
  requestedStatus: TicketStatus;
  allowedTransitions: TicketStatus[];
}

export function createInvalidStatusTransitionException(
  currentStatus: TicketStatus,
  requestedStatus: TicketStatus,
): BadRequestException {
  const body: InvalidStatusTransitionBody = {
    message: getTransitionErrorMessage(currentStatus, requestedStatus),
    errorCode: INVALID_STATUS_TRANSITION_CODE,
    currentStatus,
    requestedStatus,
    allowedTransitions: getAllowedTransitions(currentStatus),
  };

  return new BadRequestException(body);
}
