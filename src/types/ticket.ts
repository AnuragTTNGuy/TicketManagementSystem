export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed"
  | "cancelled";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo?: User | null;
  createdBy: User | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
  createdBy: string;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  priority?: TicketPriority;
  assignedTo?: string;
}

export interface Comment {
  _id: string;
  ticketId: string;
  message: string;
  createdBy: User | null;
  createdAt: string;
}

export interface CreateCommentInput {
  ticketId: string;
  message: string;
  createdBy: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
}

export interface TicketFilters {
  search?: string;
  status?: TicketStatus;
}
