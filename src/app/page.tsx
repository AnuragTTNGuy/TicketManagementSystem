import { Suspense } from "react";
import TicketsDashboard from "@/components/TicketsDashboard";

export default function Home() {
  return (
    <main className="min-h-screen p-6 sm:p-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Ticket Management System
          </h1>
          <p className="mt-2 text-sm text-black/60 dark:text-white/60">
            Create, search, and track internal support tickets. All data is
            stored in MongoDB and survives restarts.
          </p>
        </header>

        <Suspense
          fallback={
            <p className="text-sm text-black/60 dark:text-white/60">
              Loading tickets...
            </p>
          }
        >
          <TicketsDashboard />
        </Suspense>
      </div>
    </main>
  );
}
