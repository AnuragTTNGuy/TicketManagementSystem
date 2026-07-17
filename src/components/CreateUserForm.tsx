"use client";

import { FormEvent, useState } from "react";
import { FieldError, FormError, fieldInputClass } from "@/components/FormError";
import { createUser } from "@/lib/api";
import { getErrorState, getFieldError } from "@/lib/api-error";
import type { FieldErrors } from "@/lib/api-error";
import type { User } from "@/types/ticket";

interface CreateUserFormProps {
  onCreated: (user: User) => void;
}

export default function CreateUserForm({ onCreated }: CreateUserFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const user = await createUser({ name, email });
      onCreated(user);
    } catch (err) {
      const nextError = getErrorState(err, "Failed to create user");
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
      <div>
        <h2 className="text-xl font-semibold">Add a User First</h2>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Tickets require a creator. Add at least one internal user to continue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="name" className="text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldInputClass(Boolean(getFieldError(fieldErrors, "name")))}
            placeholder="Jane Smith"
            aria-invalid={Boolean(getFieldError(fieldErrors, "name"))}
          />
          <FieldError message={getFieldError(fieldErrors, "name")} />
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldInputClass(Boolean(getFieldError(fieldErrors, "email")))}
            placeholder="jane@company.com"
            aria-invalid={Boolean(getFieldError(fieldErrors, "email"))}
          />
          <FieldError message={getFieldError(fieldErrors, "email")} />
        </div>
      </div>

      <FormError message={error} />

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {submitting ? "Saving..." : "Add User"}
      </button>
    </form>
  );
}
