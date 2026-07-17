"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import CreateTicketForm from "@/components/CreateTicketForm";
import CreateUserForm from "@/components/CreateUserForm";
import TicketFilters from "@/components/TicketFilters";
import TicketList from "@/components/TicketList";
import { FormError } from "@/components/FormError";
import { getTickets, getUsers } from "@/lib/api";
import { getErrorState } from "@/lib/api-error";
import type { Ticket, TicketStatus, User } from "@/types/ticket";

export default function TicketsDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [users, setUsers] = useState<User[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState<TicketStatus | "">(
    (searchParams.get("status") as TicketStatus | null) ?? "",
  );
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncUrl = useCallback(
    (nextSearch: string, nextStatus: TicketStatus | "") => {
      const params = new URLSearchParams();
      if (nextSearch.trim()) {
        params.set("search", nextSearch.trim());
      }
      if (nextStatus) {
        params.set("status", nextStatus);
      }

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      const nextError = getErrorState(err, "Failed to load users");
      setError(nextError.message);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const loadTickets = useCallback(
    async (filters: { search: string; status: TicketStatus | "" }) => {
      setLoadingTickets(true);
      try {
        const data = await getTickets({
          search: filters.search,
          status: filters.status || undefined,
        });
        setTickets(data);
        setError(null);
      } catch (err) {
        const nextError = getErrorState(err, "Failed to load tickets");
        setError(nextError.message);
      } finally {
        setLoadingTickets(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      syncUrl(search, status);
      void loadTickets({ search, status });
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [loadTickets, search, status, syncUrl]);

  function handleUserCreated(user: User) {
    setUsers((current) => [...current, user]);
  }

  function handleTicketCreated() {
    void loadTickets({ search, status });
  }

  function handleClearFilters() {
    setSearch("");
    setStatus("");
  }

  const hasFilters = search.trim().length > 0 || status !== "";

  return (
    <div className="space-y-8">
      {error && <FormError message={error} />}

      {loadingUsers ? (
        <p className="text-sm text-black/60 dark:text-white/60">
          Loading users...
        </p>
      ) : users.length === 0 ? (
        <CreateUserForm onCreated={handleUserCreated} />
      ) : (
        <CreateTicketForm users={users} onCreated={handleTicketCreated} />
      )}

      <TicketFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onClear={handleClearFilters}
      />

      <TicketList
        tickets={tickets}
        loading={loadingTickets}
        hasFilters={hasFilters}
      />
    </div>
  );
}
