"use client";

import { FormEvent, useState } from "react";
import { FieldError, FormError, fieldInputClass } from "@/components/FormError";
import { createTicket } from "@/lib/api";
import { getErrorState, getFieldError } from "@/lib/api-error";
import type { FieldErrors } from "@/lib/api-error";
import type { TicketPriority, User } from "@/types/ticket";
import { formatLabel } from "@/lib/ticket-ui";

interface CreateTicketFormProps {
  users: User[];
  onCreated: () => void;
}

const priorities: TicketPriority[] = ["low", "medium", "high", "urgent"];

export default function CreateTicketForm({
  users,
  onCreated,
}: CreateTicketFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("medium");
  const [createdBy, setCreatedBy] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      await createTicket({ title, description, priority, createdBy });
      setTitle("");
      setDescription("");
      setPriority("medium");
      setCreatedBy("");
      onCreated();
    } catch (err) {
      const nextError = getErrorState(err, "Failed to create ticket");
      setError(nextError.message);
      setFieldErrors(nextError.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-black/10 dark:border-white/15 p-6 space-y-4"
    >
      <h2 className="text-xl font-semibold">Create Ticket</h2>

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
          placeholder="Brief summary of the issue"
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
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={fieldInputClass(
            Boolean(getFieldError(fieldErrors, "description")),
          )}
          placeholder="Detailed description (at least 10 characters)"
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
          <label htmlFor="createdBy" className="text-sm font-medium">
            Created By
          </label>
          <select
            id="createdBy"
            required
            value={createdBy}
            onChange={(event) => setCreatedBy(event.target.value)}
            className={fieldInputClass(
              Boolean(getFieldError(fieldErrors, "createdBy")),
            )}
            aria-invalid={Boolean(getFieldError(fieldErrors, "createdBy"))}
          >
            <option value="" disabled>
              Select a user
            </option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </select>
          <FieldError message={getFieldError(fieldErrors, "createdBy")} />
        </div>
      </div>

      <FormError message={error} />

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {submitting ? "Creating..." : "Create Ticket"}
      </button>
    </form>
  );
}
