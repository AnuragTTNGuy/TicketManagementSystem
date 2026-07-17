import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TicketStatusLifecycle from "./TicketStatusLifecycle";

describe("TicketStatusLifecycle", () => {
  it("shows allowed next steps for open tickets", () => {
    render(<TicketStatusLifecycle currentStatus="open" />);

    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText(/Allowed next steps:/)).toHaveTextContent(
      "In Progress, Cancelled",
    );
  });

  it("shows terminal guidance for closed tickets", () => {
    render(<TicketStatusLifecycle currentStatus="closed" />);

    expect(screen.getByText("Closed")).toBeInTheDocument();
    expect(screen.queryByText(/Allowed next steps:/)).not.toBeInTheDocument();
  });

  it("shows cancellation guidance", () => {
    render(<TicketStatusLifecycle currentStatus="cancelled" />);

    expect(
      screen.getByText(/left the main lifecycle/i),
    ).toBeInTheDocument();
  });
});
