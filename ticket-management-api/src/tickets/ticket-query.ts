import { FilterQuery } from 'mongoose';
import { TicketStatus } from './schemas/ticket.schema';
import { ListTicketsQueryDto } from './dto/ticket.dto';

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildTicketFilter(
  query: ListTicketsQueryDto,
): FilterQuery<unknown> {
  const filter: FilterQuery<unknown> = {};

  if (query.status) {
    filter.status = query.status;
  }

  const keyword = query.search?.trim();
  if (keyword) {
    const pattern = new RegExp(escapeRegex(keyword), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  return filter;
}

export function isValidTicketStatus(value: string): value is TicketStatus {
  return Object.values(TicketStatus).includes(value as TicketStatus);
}
