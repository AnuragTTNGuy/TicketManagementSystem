import { TicketStatus } from './schemas/ticket.schema';

export const TICKET_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.OPEN]: [TicketStatus.IN_PROGRESS, TicketStatus.CANCELLED],
  [TicketStatus.IN_PROGRESS]: [
    TicketStatus.RESOLVED,
    TicketStatus.CANCELLED,
  ],
  [TicketStatus.RESOLVED]: [TicketStatus.CLOSED],
  [TicketStatus.CLOSED]: [],
  [TicketStatus.CANCELLED]: [],
};

export function getAllowedTransitions(
  status: TicketStatus,
): TicketStatus[] {
  return TICKET_STATUS_TRANSITIONS[status] ?? [];
}

export function canTransition(
  from: TicketStatus,
  to: TicketStatus,
): boolean {
  if (from === to) {
    return false;
  }

  return getAllowedTransitions(from).includes(to);
}

export function formatStatusLabel(status: TicketStatus): string {
  return status.replace(/_/g, ' ');
}

export function getTransitionErrorMessage(
  from: TicketStatus,
  to: TicketStatus,
): string {
  if (from === to) {
    return `Ticket is already "${formatStatusLabel(from)}". Choose a different status.`;
  }

  const allowed = getAllowedTransitions(from);

  if (allowed.length === 0) {
    return `Ticket status "${formatStatusLabel(from)}" is terminal. No further transitions are allowed.`;
  }

  const allowedLabels = allowed.map(formatStatusLabel).join(', ');

  return `Invalid status transition from "${formatStatusLabel(from)}" to "${formatStatusLabel(to)}". Allowed transitions: ${allowedLabels}.`;
}
