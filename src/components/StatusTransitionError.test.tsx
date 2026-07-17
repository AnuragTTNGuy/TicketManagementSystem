import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatusTransitionError from "./StatusTransitionError";
import { ApiError, INVALID_STATUS_TRANSITION_CODE } from "@/lib/api-error";

describe("StatusTransitionError", () => {
  it("renders the rejection message", () => {
    render(
      <StatusTransitionError
        fallbackStatus="open"
        error={
          new ApiError("Invalid status transition from open to closed", {}, 400, {
            errorCode: INVALID_STATUS_TRANSITION_CODE,
            transitionError: {
              errorCode: INVALID_STATUS_TRANSITION_CODE,
              currentStatus: "open",
              requestedStatus: "closed",
              allowedTransitions: ["in_progress", "cancelled"],
            },
          })
        }
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Status change rejected");
    expect(screen.getByRole("alert")).toHaveTextContent("Start Progress");
    expect(screen.getByRole("alert")).toHaveTextContent("Cancel Ticket");
  });

  it("renders terminal state guidance", () => {
    render(
      <StatusTransitionError
        fallbackStatus="closed"
        error={
          new ApiError("Ticket status closed is terminal", {}, 400, {
            errorCode: INVALID_STATUS_TRANSITION_CODE,
            transitionError: {
              errorCode: INVALID_STATUS_TRANSITION_CODE,
              currentStatus: "closed",
              requestedStatus: "open",
              allowedTransitions: [],
            },
          })
        }
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("terminal state");
  });
});
