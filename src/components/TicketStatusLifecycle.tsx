import {
  LIFECYCLE_STATUSES,
  formatStatusLabel,
  getAllowedTransitions,
  isTerminalStatus,
} from "@/lib/ticket-state-machine";
import { statusStyles } from "@/lib/ticket-ui";
import type { TicketStatus } from "@/types/ticket";

interface TicketStatusLifecycleProps {
  currentStatus: TicketStatus;
}

function stepState(
  step: TicketStatus,
  currentStatus: TicketStatus,
): "complete" | "current" | "upcoming" | "cancelled" {
  if (currentStatus === "cancelled") {
    return step === "open" ? "complete" : "cancelled";
  }

  const currentIndex = LIFECYCLE_STATUSES.indexOf(currentStatus);
  const stepIndex = LIFECYCLE_STATUSES.indexOf(step);

  if (stepIndex < currentIndex) {
    return "complete";
  }

  if (stepIndex === currentIndex) {
    return "current";
  }

  return "upcoming";
}

export default function TicketStatusLifecycle({
  currentStatus,
}: TicketStatusLifecycleProps) {
  const allowed = getAllowedTransitions(currentStatus);
  const terminal = isTerminalStatus(currentStatus);

  return (
    <div className="space-y-3">
      <ol className="flex flex-wrap items-center gap-2 text-xs">
        {LIFECYCLE_STATUSES.map((step, index) => {
          const state = stepState(step, currentStatus);

          return (
            <li key={step} className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 font-medium capitalize ${
                  state === "current"
                    ? statusStyles[step]
                    : state === "complete"
                      ? "bg-black/10 text-black/70 dark:bg-white/10 dark:text-white/70"
                      : "border border-dashed border-black/15 text-black/40 dark:border-white/20 dark:text-white/40"
                }`}
              >
                {formatStatusLabel(step)}
              </span>
              {index < LIFECYCLE_STATUSES.length - 1 && (
                <span className="text-black/30 dark:text-white/30">→</span>
              )}
            </li>
          );
        })}
      </ol>

      {currentStatus === "cancelled" && (
        <p className="text-xs text-red-700 dark:text-red-300">
          This ticket was cancelled and left the main lifecycle.
        </p>
      )}

      {!terminal && currentStatus !== "cancelled" && (
        <p className="text-xs text-black/60 dark:text-white/60">
          Allowed next steps:{" "}
          {allowed.map((status) => formatStatusLabel(status)).join(", ")}
        </p>
      )}
    </div>
  );
}
