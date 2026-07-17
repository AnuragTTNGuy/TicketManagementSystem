import { TicketStatus } from './schemas/ticket.schema';
import {
  canTransition,
  getAllowedTransitions,
  getTransitionErrorMessage,
  TICKET_STATUS_TRANSITIONS,
} from './ticket-state-machine';

describe('ticket-state-machine', () => {
  it('defines the core lifecycle transitions', () => {
    expect(TICKET_STATUS_TRANSITIONS[TicketStatus.OPEN]).toEqual([
      TicketStatus.IN_PROGRESS,
      TicketStatus.CANCELLED,
    ]);
    expect(TICKET_STATUS_TRANSITIONS[TicketStatus.IN_PROGRESS]).toEqual([
      TicketStatus.RESOLVED,
      TicketStatus.CANCELLED,
    ]);
    expect(TICKET_STATUS_TRANSITIONS[TicketStatus.RESOLVED]).toEqual([
      TicketStatus.CLOSED,
    ]);
    expect(TICKET_STATUS_TRANSITIONS[TicketStatus.CLOSED]).toEqual([]);
    expect(TICKET_STATUS_TRANSITIONS[TicketStatus.CANCELLED]).toEqual([]);
  });

  it('allows valid transitions', () => {
    expect(canTransition(TicketStatus.OPEN, TicketStatus.IN_PROGRESS)).toBe(
      true,
    );
    expect(canTransition(TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED)).toBe(
      true,
    );
    expect(canTransition(TicketStatus.RESOLVED, TicketStatus.CLOSED)).toBe(
      true,
    );
    expect(canTransition(TicketStatus.OPEN, TicketStatus.CANCELLED)).toBe(true);
    expect(
      canTransition(TicketStatus.IN_PROGRESS, TicketStatus.CANCELLED),
    ).toBe(true);
  });

  it('rejects invalid transitions', () => {
    expect(canTransition(TicketStatus.OPEN, TicketStatus.RESOLVED)).toBe(false);
    expect(canTransition(TicketStatus.OPEN, TicketStatus.CLOSED)).toBe(false);
    expect(canTransition(TicketStatus.IN_PROGRESS, TicketStatus.OPEN)).toBe(
      false,
    );
    expect(canTransition(TicketStatus.RESOLVED, TicketStatus.CANCELLED)).toBe(
      false,
    );
    expect(canTransition(TicketStatus.CLOSED, TicketStatus.OPEN)).toBe(false);
    expect(canTransition(TicketStatus.CANCELLED, TicketStatus.OPEN)).toBe(
      false,
    );
    expect(canTransition(TicketStatus.OPEN, TicketStatus.OPEN)).toBe(false);
  });

  it('returns helpful error messages', () => {
    expect(
      getTransitionErrorMessage(TicketStatus.OPEN, TicketStatus.CLOSED),
    ).toContain('Allowed transitions: in progress, cancelled');

    expect(getTransitionErrorMessage(TicketStatus.CLOSED, TicketStatus.OPEN)).toBe(
      'Ticket status "closed" is terminal. No further transitions are allowed.',
    );

    expect(getTransitionErrorMessage(TicketStatus.OPEN, TicketStatus.OPEN)).toBe(
      'Ticket is already "open". Choose a different status.',
    );
  });

  it('exposes allowed transitions for each status', () => {
    expect(getAllowedTransitions(TicketStatus.RESOLVED)).toEqual([
      TicketStatus.CLOSED,
    ]);
    expect(getAllowedTransitions(TicketStatus.CANCELLED)).toEqual([]);
  });
});
