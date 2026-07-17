import { describe, expect, it } from "vitest";
import {
  ApiError,
  INVALID_STATUS_TRANSITION_CODE,
  getErrorState,
  getFieldError,
  parseApiError,
} from "./api-error";

describe("api-error", () => {
  it("stores field errors and status code", () => {
    const error = new ApiError("Validation failed", { title: "Required" }, 400);

    expect(error.message).toBe("Validation failed");
    expect(error.fieldErrors.title).toBe("Required");
    expect(error.statusCode).toBe(400);
  });

  it("detects invalid status transition errors", () => {
    const error = new ApiError("Rejected", {}, 400, {
      errorCode: INVALID_STATUS_TRANSITION_CODE,
    });

    expect(error.isInvalidStatusTransition()).toBe(true);
  });

  it("returns a field error by name", () => {
    expect(getFieldError({ title: "Required" }, "title")).toBe("Required");
    expect(getFieldError({}, "title")).toBeUndefined();
  });

  it("parses validation errors from api responses", async () => {
    const response = new Response(null, { status: 400 });
    const error = parseApiError(
      response,
      JSON.stringify({
        message: "Validation failed",
        fieldErrors: { email: "Email must be valid" },
        statusCode: 400,
      }),
    );

    expect(error.message).toBe("Email must be valid");
    expect(error.fieldErrors.email).toBe("Email must be valid");
    expect(error.statusCode).toBe(400);
  });

  it("parses structured status transition errors", () => {
    const response = new Response(null, { status: 400 });
    const error = parseApiError(
      response,
      JSON.stringify({
        message: "Invalid status transition",
        errorCode: INVALID_STATUS_TRANSITION_CODE,
        currentStatus: "open",
        requestedStatus: "closed",
        allowedTransitions: ["in_progress", "cancelled"],
      }),
    );

    expect(error.isInvalidStatusTransition()).toBe(true);
    expect(error.transitionError?.allowedTransitions).toEqual([
      "in_progress",
      "cancelled",
    ]);
  });

  it("falls back when response body is not json", () => {
    const response = new Response(null, { status: 500 });
    const error = parseApiError(response, "Server exploded");

    expect(error.message).toBe("Server exploded");
    expect(error.statusCode).toBe(500);
  });

  it("extracts error state from ApiError instances", () => {
    const error = new ApiError("Bad request", { title: "Required" });

    expect(getErrorState(error, "Fallback")).toEqual({
      message: "Bad request",
      fieldErrors: { title: "Required" },
    });
  });

  it("uses fallback message for unknown errors", () => {
    expect(getErrorState("boom", "Something went wrong")).toEqual({
      message: "Something went wrong",
      fieldErrors: {},
    });
  });
});
