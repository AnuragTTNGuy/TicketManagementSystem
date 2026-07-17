import Link from "next/link";
import type { Ticket } from "@/types/ticket";
import { formatLabel, priorityStyles, statusStyles } from "@/lib/ticket-ui";

interface TicketListProps {
  tickets: Ticket[];
  loading: boolean;
  hasFilters?: boolean;
}

export default function TicketList({
  tickets,
  loading,
  hasFilters = false,
}: TicketListProps) {
  if (loading) {
    return (
      <section className="rounded-xl border border-black/10 dark:border-white/15 p-6">
        <h2 className="text-xl font-semibold mb-4">Tickets</h2>
        <p className="text-sm text-black/60 dark:text-white/60">
          Loading tickets...
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-black/10 dark:border-white/15 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Tickets</h2>
        <span className="text-sm text-black/60 dark:text-white/60">
          {tickets.length} total
        </span>
      </div>

      {tickets.length === 0 ? (
        <p className="text-sm text-black/60 dark:text-white/60">
          {hasFilters
            ? "No tickets match your search or filter."
            : "No tickets yet. Create your first ticket above."}
        </p>
      ) : (
        <ul className="space-y-3">
          {tickets.map((ticket) => (
            <li
              key={ticket._id}
              className="rounded-lg border border-black/10 dark:border-white/15 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <Link
                  href={`/tickets/${ticket._id}`}
                  className="font-medium hover:underline"
                >
                  {ticket.title}
                </Link>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${priorityStyles[ticket.priority]}`}
                  >
                    {ticket.priority}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusStyles[ticket.status]}`}
                  >
                    {formatLabel(ticket.status)}
                  </span>
                </div>
              </div>

              <p className="mt-2 text-sm text-black/70 dark:text-white/70 line-clamp-2">
                {ticket.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-black/50 dark:text-white/50">
                <p>
                  Created by {ticket.createdBy?.name ?? "Unknown"} ·{" "}
                  {ticket.assignedTo
                    ? `Assigned to ${ticket.assignedTo?.name ?? "Unknown"}`
                    : "Unassigned"}{" "}
                  · {new Date(ticket.createdAt).toLocaleString()}
                </p>
                <Link
                  href={`/tickets/${ticket._id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  View details
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
