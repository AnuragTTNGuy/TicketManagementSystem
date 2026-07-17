import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createComment,
  createTicket,
  createUser,
  getComments,
  getTicket,
  getTickets,
  getUsers,
  updateTicket,
  updateTicketStatus,
} from "./api";
import { ApiError } from "./api-error";

describe("api client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches users", async () => {
    const users = [{ _id: "1", name: "Jane", email: "j@x.com", role: "user" }];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(users), { status: 200 }),
      ),
    );

    await expect(getUsers()).resolves.toEqual(users);
    expect(fetch).toHaveBeenCalledWith("/api/users", expect.any(Object));
  });

  it("creates a user with json body", async () => {
    const user = { _id: "1", name: "Jane", email: "j@x.com", role: "user" };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(user), { status: 201 }),
      ),
    );

    await expect(
      createUser({ name: "Jane", email: "j@x.com" }),
    ).resolves.toEqual(user);
    expect(fetch).toHaveBeenCalledWith(
      "/api/users",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Jane", email: "j@x.com" }),
      }),
    );
  });

  it("builds ticket query params", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("[]", { status: 200 })),
    );

    await getTickets({ search: " login ", status: "open" });

    expect(fetch).toHaveBeenCalledWith(
      "/api/tickets?search=login&status=open",
      expect.any(Object),
    );
  });

  it("creates and updates tickets", async () => {
    const ticket = {
      _id: "ticket-id",
      title: "Login issue",
      description: "Users cannot sign in",
      priority: "high",
      status: "open",
      createdBy: { _id: "user-id", name: "Jane", email: "j@x.com", role: "user" },
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify(ticket), { status: 201 }),
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ ...ticket, title: "Updated" }), {
            status: 200,
          }),
        ),
    );

    await expect(
      createTicket({
        title: "Login issue",
        description: "Users cannot sign in",
        priority: "high",
        createdBy: "user-id",
      }),
    ).resolves.toEqual(ticket);

    await expect(
      updateTicket("ticket-id", { title: "Updated" }),
    ).resolves.toEqual({
      ...ticket,
      title: "Updated",
    });
  });

  it("updates ticket status through dedicated endpoint", async () => {
    const ticket = { _id: "ticket-id", status: "in_progress" };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(ticket), { status: 200 }),
      ),
    );

    await expect(updateTicketStatus("ticket-id", "in_progress")).resolves.toEqual(
      ticket,
    );
    expect(fetch).toHaveBeenCalledWith(
      "/api/tickets/ticket-id/status",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "in_progress" }),
      }),
    );
  });

  it("loads ticket details and comments", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ _id: "ticket-id" }), { status: 200 }),
        )
        .mockResolvedValueOnce(new Response("[]", { status: 200 })),
    );

    await expect(getTicket("ticket-id")).resolves.toEqual({ _id: "ticket-id" });
    await expect(getComments("ticket-id")).resolves.toEqual([]);
  });

  it("throws ApiError for failed requests", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: "Validation failed",
            fieldErrors: { title: "Title is required" },
          }),
          { status: 400 },
        ),
      ),
    );

    await expect(getUsers()).rejects.toBeInstanceOf(ApiError);
  });

  it("creates comments", async () => {
    const comment = {
      _id: "comment-id",
      ticketId: "ticket-id",
      message: "Looks good",
      createdBy: { _id: "user-id", name: "Jane", email: "j@x.com", role: "user" },
      createdAt: "2026-01-01T00:00:00.000Z",
    };

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(comment), { status: 201 }),
      ),
    );

    await expect(
      createComment({
        ticketId: "ticket-id",
        message: "Looks good",
        createdBy: "user-id",
      }),
    ).resolves.toEqual(comment);
  });
});
