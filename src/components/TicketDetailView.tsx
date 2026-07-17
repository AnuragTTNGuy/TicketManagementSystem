"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import TicketComments from "@/components/TicketComments";
import TicketStatusActions from "@/components/TicketStatusActions";
import { FieldError, FormError, fieldInputClass } from "@/components/FormError";
import { getTicket, getUsers, updateTicket } from "@/lib/api";
import { getErrorState, getFieldError } from "@/lib/api-error";
import type { FieldErrors } from "@/lib/api-error";
import {
  formatLabel,
  getUserId,
  getUserName,
  priorityStyles,
  statusStyles,
} from "@/lib/ticket-ui";
import type { Ticket, TicketPriority, User } from "@/types/ticket";

interface TicketDetailViewProps {
  ticketId: string;
}

const priorities: TicketPriority[] = ["low", "medium", "high", "urgent"];

export default function TicketDetailView({ ticketId }: TicketDetailViewProps) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("medium");
  const [assignedTo, setAssignedTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState<string | null>(null);

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [ticketData, usersData] = await Promise.all([
        getTicket(ticketId),
        getUsers(),
      ]);

      setTicket(ticketData);
      setUsers(usersData);
      setTitle(ticketData.title);
      setDescription(ticketData.description);
      setPriority(ticketData.priority);
      setAssignedTo(getUserId(ticketData.assignedTo));
    } catch (err) {
      const nextError = getErrorState(err, "Failed to load ticket");
      setError(nextError.message);
      setFieldErrors(nextError.fieldErrors);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    void loadTicket();
  }, [loadTicket]);

  function handleStatusUpdated(updatedTicket: Ticket) {
    setTicket(updatedTicket);
    setSuccess(null);
    setError(null);
  }

  function handleStatusRejected() {
    void loadTicket();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    setSuccess(null);

    try {
      const updatedTicket = await updateTicket(ticketId, {
        title,
        description,
        priority,
        assignedTo,
      });
      setTicket(updatedTicket);
      setSuccess("Ticket updated successfully.");
    } catch (err) {
      const nextError = getErrorState(err, "Failed to update ticket");
      setError(nextError.message);
      setFieldErrors(nextError.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-black/60 dark:text-white/60">
        Loading ticket...
      </p>
    );
  }

  if (!ticket) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600">{error ?? "Ticket not found."}</p>
        <Link href="/" className="text-sm underline">
          Back to tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="text-sm text-black/60 dark:text-white/60 hover:underline"
      >
        ← Back to tickets
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${priorityStyles[ticket.priority]}`}
          >
            {ticket.priority}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusStyles[ticket.status]}`}
          >
            {formatLabel(ticket.status)}
          </span>
        </div>

        <div className="text-sm text-black/60 dark:text-white/60 space-y-1">
          <p>Created by {getUserName(ticket.createdBy)}</p>
          <p>Created {new Date(ticket.createdAt).toLocaleString()}</p>
          <p>Last updated {new Date(ticket.updatedAt).toLocaleString()}</p>
        </div>
      </header>

      <TicketStatusActions
        ticket={ticket}
        onUpdated={handleStatusUpdated}
        onRejected={handleStatusRejected}
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-black/10 dark:border-white/15 p-6 space-y-4"
      >
        <h1 className="text-2xl font-semibold">Ticket Details</h1>

        <div className="space-y-1">
          <label htmlFor="title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={fieldInputClass(Boolean(getFieldError(fieldErrors, "title")))}
            aria-invalid={Boolean(getFieldError(fieldErrors, "title"))}
          />
          <FieldError message={getFieldError(fieldErrors, "title")} />
        </div>

        <div className="space-y-1">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            required
            rows={6}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={fieldInputClass(
              Boolean(getFieldError(fieldErrors, "description")),
            )}
            aria-invalid={Boolean(getFieldError(fieldErrors, "description"))}
          />
          <FieldError message={getFieldError(fieldErrors, "description")} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="priority" className="text-sm font-medium">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TicketPriority)
              }
              className={fieldInputClass(
                Boolean(getFieldError(fieldErrors, "priority")),
              )}
            >
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {formatLabel(value)}
                </option>
              ))}
            </select>
            <FieldError message={getFieldError(fieldErrors, "priority")} />
          </div>

          <div className="space-y-1">
            <label htmlFor="assignedTo" className="text-sm font-medium">
              Assignee
            </label>
            <select
              id="assignedTo"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              className={fieldInputClass(
                Boolean(getFieldError(fieldErrors, "assignedTo")),
              )}
              aria-invalid={Boolean(getFieldError(fieldErrors, "assignedTo"))}
            >
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name}
                </option>
              ))}
            </select>
            <FieldError message={getFieldError(fieldErrors, "assignedTo")} />
          </div>
        </div>

        <FormError message={error} />
        {success && <p className="text-sm text-green-600">{success}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <TicketComments ticketId={ticketId} users={users} />
    </div>
  );
}
