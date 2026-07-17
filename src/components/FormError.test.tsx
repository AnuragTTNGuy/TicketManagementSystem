import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FieldError, FormError } from "./FormError";

describe("FormError", () => {
  it("renders nothing without a message", () => {
    const { container } = render(<FormError />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders an alert for error messages", () => {
    render(<FormError message="Something went wrong" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
  });
});

describe("FieldError", () => {
  it("renders field-level validation messages", () => {
    render(<FieldError message="Title is required" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
  });
});
