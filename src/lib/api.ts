import type {
  Comment,
  CreateCommentInput,
  CreateTicketInput,
  CreateUserInput,
  Ticket,
  TicketFilters,
  TicketStatus,
  UpdateTicketInput,
  User,
} from "@/types/ticket";
import { ApiError, parseApiError } from "@/lib/api-error";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw parseApiError(response, bodyText);
  }

  return response.json() as Promise<T>;
}

export { ApiError };

export function getUsers(): Promise<User[]> {
  return request<User[]>("/users");
}

export function createUser(input: CreateUserInput): Promise<User> {
  return request<User>("/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getTickets(filters: TicketFilters = {}): Promise<Ticket[]> {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  const query = params.toString();
  return request<Ticket[]>(query ? `/tickets?${query}` : "/tickets");
}

export function createTicket(input: CreateTicketInput): Promise<Ticket> {
  return request<Ticket>("/tickets", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getTicket(id: string): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}`);
}

export function updateTicket(
  id: string,
  input: UpdateTicketInput,
): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function updateTicketStatus(
  id: string,
  status: TicketStatus,
): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getComments(ticketId: string): Promise<Comment[]> {
  return request<Comment[]>(`/comments?ticketId=${ticketId}`);
}

export function createComment(input: CreateCommentInput): Promise<Comment> {
  return request<Comment>("/comments", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
