import { ApiError } from "@/lib/api-error";
import {
  formatStatusLabel,
  getTransitionLabel,
} from "@/lib/ticket-state-machine";
import type { TicketStatus } from "@/types/ticket";

interface StatusTransitionErrorProps {
  error: ApiError;
  fallbackStatus: TicketStatus;
}

export default function StatusTransitionError({
  error,
  fallbackStatus,
}: StatusTransitionErrorProps) {
  const transition = error.transitionError;

  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200 space-y-2"
    >
      <p className="font-medium">Status change rejected</p>
      <p>{error.message}</p>

      {transition && transition.allowedTransitions.length > 0 && (
        <p>
          From{" "}
          <span className="font-medium capitalize">
            {formatStatusLabel(transition.currentStatus as TicketStatus)}
          </span>
          , you can only move to:{" "}
          {transition.allowedTransitions
            .map((status) =>
              getTransitionLabel(
                transition.currentStatus as TicketStatus,
                status as TicketStatus,
              ),
            )
            .join(", ")}
          .
        </p>
      )}

      {transition && transition.allowedTransitions.length === 0 && (
        <p>
          <span className="font-medium capitalize">
            {formatStatusLabel(transition.currentStatus as TicketStatus)}
          </span>{" "}
          is a terminal state. No further changes are permitted.
        </p>
      )}

      {!transition && (
        <p className="text-xs">
          Current ticket status:{" "}
          <span className="font-medium capitalize">
            {formatStatusLabel(fallbackStatus)}
          </span>
        </p>
      )}
    </div>
  );
}
