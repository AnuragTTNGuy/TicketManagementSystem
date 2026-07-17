import { buildTicketFilter } from './ticket-query';
import { ListTicketsQueryDto } from './dto/ticket.dto';
import { TicketStatus } from './schemas/ticket.schema';
import { isValidTicketStatus } from './ticket-query';

describe('ticket-query', () => {
  it('builds a keyword filter across title and description', () => {
    expect(buildTicketFilter({ search: 'login bug' })).toEqual({
      $or: [
        { title: /login bug/i },
        { description: /login bug/i },
      ],
    });
  });

  it('builds a status filter', () => {
    expect(buildTicketFilter({ status: TicketStatus.OPEN })).toEqual({
      status: TicketStatus.OPEN,
    });
  });

  it('combines keyword and status filters', () => {
    expect(
      buildTicketFilter({ search: 'billing', status: TicketStatus.RESOLVED }),
    ).toEqual({
      status: TicketStatus.RESOLVED,
      $or: [{ title: /billing/i }, { description: /billing/i }],
    });
  });

  it('escapes regex characters in search terms', () => {
    expect(buildTicketFilter({ search: 'a+b(c)' })).toEqual({
      $or: [{ title: /a\+b\(c\)/i }, { description: /a\+b\(c\)/i }],
    });
  });

  it('validates ticket status values', () => {
    expect(isValidTicketStatus('open')).toBe(true);
    expect(isValidTicketStatus('cancelled')).toBe(true);
    expect(isValidTicketStatus('invalid')).toBe(false);
  });
});
