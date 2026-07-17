import type { TicketStatus } from "@/types/ticket";
import { formatLabel } from "@/lib/ticket-ui";

export const TICKET_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  open: ["in_progress", "cancelled"],
  in_progress: ["resolved", "cancelled"],
  resolved: ["closed"],
  closed: [],
  cancelled: [],
};

export const STATUS_ACTION_LABELS: Record<string, string> = {
  "open->in_progress": "Start Progress",
  "open->cancelled": "Cancel Ticket",
  "in_progress->resolved": "Mark Resolved",
  "in_progress->cancelled": "Cancel Ticket",
  "resolved->closed": "Close Ticket",
};

export const LIFECYCLE_STATUSES: TicketStatus[] = [
  "open",
  "in_progress",
  "resolved",
  "closed",
];

export function getAllowedTransitions(status: TicketStatus): TicketStatus[] {
  return TICKET_STATUS_TRANSITIONS[status] ?? [];
}

export function isTerminalStatus(status: TicketStatus): boolean {
  return getAllowedTransitions(status).length === 0;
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
  return formatLabel(status);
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

  const allowedLabels = allowed.map(formatStatusLabel).join(", ");

  return `Invalid status transition from "${formatStatusLabel(from)}" to "${formatStatusLabel(to)}". Allowed transitions: ${allowedLabels}.`;
}

export function getTransitionLabel(
  from: TicketStatus,
  to: TicketStatus,
): string {
  return (
    STATUS_ACTION_LABELS[`${from}->${to}`] ??
    `Move to ${formatStatusLabel(to)}`
  );
}

export function formatAllowedTransitions(status: TicketStatus): string {
  const allowed = getAllowedTransitions(status);

  if (allowed.length === 0) {
    return "none";
  }

  return allowed.map(getTransitionLabel.bind(null, status)).join(", ");
}
