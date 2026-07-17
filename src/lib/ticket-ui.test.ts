import { describe, expect, it } from "vitest";
import {
  formatLabel,
  getUserId,
  getUserName,
} from "./ticket-ui";

describe("ticket-ui", () => {
  it("formats labels with title case", () => {
    expect(formatLabel("in_progress")).toBe("In Progress");
    expect(formatLabel("low")).toBe("Low");
  });

  it("extracts user ids from references", () => {
    expect(getUserId(null)).toBe("");
    expect(getUserId("user-id")).toBe("user-id");
    expect(getUserId({ _id: "user-id", name: "Jane", email: "j@x.com", role: "user" })).toBe(
      "user-id",
    );
  });

  it("returns user names safely", () => {
    expect(getUserName(null)).toBe("Unknown");
    expect(getUserName("user-id")).toBe("Unknown");
    expect(getUserName({ _id: "user-id", name: "Jane Doe", email: "j@x.com", role: "user" })).toBe(
      "Jane Doe",
    );
  });
});
