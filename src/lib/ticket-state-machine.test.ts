import { describe, expect, it } from "vitest";
import {
  canTransition,
  formatAllowedTransitions,
  formatStatusLabel,
  getAllowedTransitions,
  getTransitionErrorMessage,
  getTransitionLabel,
  isTerminalStatus,
} from "./ticket-state-machine";

describe("ticket-state-machine", () => {
  it("defines allowed transitions for each status", () => {
    expect(getAllowedTransitions("open")).toEqual(["in_progress", "cancelled"]);
    expect(getAllowedTransitions("resolved")).toEqual(["closed"]);
    expect(getAllowedTransitions("closed")).toEqual([]);
  });

  it("allows valid transitions", () => {
    expect(canTransition("open", "in_progress")).toBe(true);
    expect(canTransition("in_progress", "resolved")).toBe(true);
    expect(canTransition("resolved", "closed")).toBe(true);
  });

  it("rejects invalid and no-op transitions", () => {
    expect(canTransition("open", "closed")).toBe(false);
    expect(canTransition("open", "open")).toBe(false);
    expect(canTransition("closed", "open")).toBe(false);
  });

  it("identifies terminal statuses", () => {
    expect(isTerminalStatus("closed")).toBe(true);
    expect(isTerminalStatus("cancelled")).toBe(true);
    expect(isTerminalStatus("open")).toBe(false);
  });

  it("formats status labels for display", () => {
    expect(formatStatusLabel("in_progress")).toBe("In Progress");
  });

  it("returns helpful transition error messages", () => {
    expect(getTransitionErrorMessage("open", "closed")).toContain(
      "Allowed transitions: In Progress, Cancelled",
    );
    expect(getTransitionErrorMessage("closed", "open")).toContain("terminal");
    expect(getTransitionErrorMessage("open", "open")).toContain("already");
  });

  it("returns action labels for known transitions", () => {
    expect(getTransitionLabel("open", "in_progress")).toBe("Start Progress");
    expect(getTransitionLabel("resolved", "closed")).toBe("Close Ticket");
  });

  it("formats allowed transitions for helper text", () => {
    expect(formatAllowedTransitions("open")).toBe(
      "Start Progress, Cancel Ticket",
    );
    expect(formatAllowedTransitions("closed")).toBe("none");
  });
});
