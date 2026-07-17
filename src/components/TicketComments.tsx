"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { FieldError, FormError, fieldInputClass } from "@/components/FormError";
import { createComment, getComments } from "@/lib/api";
import { getErrorState, getFieldError } from "@/lib/api-error";
import type { FieldErrors } from "@/lib/api-error";
import type { Comment, User } from "@/types/ticket";

interface TicketCommentsProps {
  ticketId: string;
  users: User[];
}

export default function TicketComments({
  ticketId,
  users,
}: TicketCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [message, setMessage] = useState("");
  const [createdBy, setCreatedBy] = useState(users[0]?._id ?? "");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const loadComments = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const data = await getComments(ticketId);
      setComments(data);
    } catch (err) {
      const nextError = getErrorState(err, "Failed to load comments");
      setLoadError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  useEffect(() => {
    if (!createdBy && users[0]) {
      setCreatedBy(users[0]._id);
    }
  }, [createdBy, users]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    try {
      const comment = await createComment({
        ticketId,
        message,
        createdBy,
      });
      setComments((current) => [...current, comment]);
      setMessage("");
    } catch (err) {
      const nextError = getErrorState(err, "Failed to add comment");
      setSubmitError(nextError.message);
      setFieldErrors(nextError.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-black/10 dark:border-white/15 p-6 space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Comments</h2>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Discuss progress and updates on this ticket.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label htmlFor="commentMessage" className="text-sm font-medium">
            Add a comment
          </label>
          <textarea
            id="commentMessage"
            required
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className={fieldInputClass(
              Boolean(getFieldError(fieldErrors, "message")),
            )}
            placeholder="Write an update..."
            aria-invalid={Boolean(getFieldError(fieldErrors, "message"))}
          />
          <FieldError message={getFieldError(fieldErrors, "message")} />
        </div>

        <div className="space-y-1">
          <label htmlFor="commentAuthor" className="text-sm font-medium">
            Comment as
          </label>
          <select
            id="commentAuthor"
            required
            value={createdBy}
            onChange={(event) => setCreatedBy(event.target.value)}
            className={fieldInputClass(
              Boolean(getFieldError(fieldErrors, "createdBy")),
            )}
            aria-invalid={Boolean(getFieldError(fieldErrors, "createdBy"))}
          >
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </select>
          <FieldError message={getFieldError(fieldErrors, "createdBy")} />
        </div>

        <button
          type="submit"
          disabled={submitting || users.length === 0}
          className="rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? "Posting..." : "Add Comment"}
        </button>
      </form>

      <FormError message={submitError} />

      {loading ? (
        <p className="text-sm text-black/60 dark:text-white/60">
          Loading comments...
        </p>
      ) : loadError ? (
        <FormError message={loadError} />
      ) : comments.length === 0 ? (
        <p className="text-sm text-black/60 dark:text-white/60">
          No comments yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              key={comment._id}
              className="rounded-lg border border-black/10 dark:border-white/15 p-4"
            >
              <p className="text-sm">{comment.message}</p>
              <p className="mt-2 text-xs text-black/50 dark:text-white/50">
                {comment.createdBy?.name ?? "Unknown"} ·{" "}
                {new Date(comment.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
