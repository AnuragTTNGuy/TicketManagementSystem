"use client";

import { useState } from "react";
import StatusTransitionError from "@/components/StatusTransitionError";
import TicketStatusLifecycle from "@/components/TicketStatusLifecycle";
import { updateTicketStatus } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import {
  canTransition,
  formatAllowedTransitions,
  getAllowedTransitions,
  getTransitionErrorMessage,
  getTransitionLabel,
  isTerminalStatus,
} from "@/lib/ticket-state-machine";
import { formatLabel, statusStyles } from "@/lib/ticket-ui";
import type { Ticket, TicketStatus } from "@/types/ticket";

interface TicketStatusActionsProps {
  ticket: Ticket;
  onUpdated: (ticket: Ticket) => void;
  onRejected?: () => void;
}

export default function TicketStatusActions({
  ticket,
  onUpdated,
  onRejected,
}: TicketStatusActionsProps) {
  const [submitting, setSubmitting] = useState<TicketStatus | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const allowedTransitions = getAllowedTransitions(ticket.status);
  const terminal = isTerminalStatus(ticket.status);

  async function handleTransition(nextStatus: TicketStatus) {
    setSubmitting(nextStatus);
    setError(null);
    setSuccess(null);

    if (!canTransition(ticket.status, nextStatus)) {
      setError(
        new ApiError(
          getTransitionErrorMessage(ticket.status, nextStatus),
          {},
          400,
          {
            errorCode: "INVALID_STATUS_TRANSITION",
            transitionError: {
              errorCode: "INVALID_STATUS_TRANSITION",
              currentStatus: ticket.status,
              requestedStatus: nextStatus,
              allowedTransitions,
            },
          },
        ),
      );
      setSubmitting(null);
      return;
    }

    try {
      const updatedTicket = await updateTicketStatus(ticket._id, nextStatus);
      onUpdated(updatedTicket);
      setSuccess(
        `Status updated to ${formatLabel(updatedTicket.status)}.`,
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err);
        if (err.isInvalidStatusTransition()) {
          onRejected?.();
        }
        return;
      }

      setError(
        new ApiError(
          err instanceof Error
            ? err.message
            : "This status change is not allowed.",
        ),
      );
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <section className="rounded-xl border border-black/10 dark:border-white/15 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Status</h2>
          <p className="mt-1 text-sm text-black/60 dark:text-white/60">
            Tickets follow a strict lifecycle. Invalid transitions are blocked by
            the server and only valid next steps are shown here.
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${statusStyles[ticket.status]}`}
        >
          {formatLabel(ticket.status)}
        </span>
      </div>

      <TicketStatusLifecycle currentStatus={ticket.status} />

      {terminal ? (
        <p className="rounded-lg border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-4 py-3 text-sm text-black/70 dark:text-white/70">
          This ticket is in a terminal state ({formatLabel(ticket.status)}).
          No further status changes are allowed.
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-medium">Available actions</p>
          <div className="flex flex-wrap gap-2">
            {allowedTransitions.map((nextStatus) => (
              <button
                key={nextStatus}
                type="button"
                disabled={submitting !== null}
                onClick={() => void handleTransition(nextStatus)}
                className="rounded-lg border border-black/10 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50"
              >
                {submitting === nextStatus
                  ? "Updating..."
                  : getTransitionLabel(ticket.status, nextStatus)}
              </button>
            ))}
          </div>
          <p className="text-xs text-black/50 dark:text-white/50">
            From {formatLabel(ticket.status)}, valid moves are:{" "}
            {formatAllowedTransitions(ticket.status)}.
          </p>
        </div>
      )}

      {success && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-200"
        >
          {success}
        </p>
      )}

      {error && (
        <StatusTransitionError error={error} fallbackStatus={ticket.status} />
      )}
    </section>
  );
}
