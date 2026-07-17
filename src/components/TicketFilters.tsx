"use client";

import type { TicketStatus } from "@/types/ticket";
import { formatLabel } from "@/lib/ticket-ui";

const statuses: TicketStatus[] = [
  "open",
  "in_progress",
  "resolved",
  "closed",
  "cancelled",
];

interface TicketFiltersProps {
  search: string;
  status: TicketStatus | "";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TicketStatus | "") => void;
  onClear: () => void;
}

export default function TicketFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onClear,
}: TicketFiltersProps) {
  const hasFilters = search.trim().length > 0 || status !== "";

  return (
    <section className="rounded-xl border border-black/10 dark:border-white/15 p-6 space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Search & Filter</h2>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Find tickets by keyword or status. Filters are reflected in the URL.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div className="space-y-1">
          <label htmlFor="ticketSearch" className="text-sm font-medium">
            Keyword
          </label>
          <input
            id="ticketSearch"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search title or description"
            className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="ticketStatus" className="text-sm font-medium">
            Status
          </label>
          <select
            id="ticketStatus"
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as TicketStatus | "")
            }
            className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
          >
            <option value="">All Statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="text-sm font-medium underline"
        >
          Clear filters
        </button>
      )}
    </section>
  );
}
