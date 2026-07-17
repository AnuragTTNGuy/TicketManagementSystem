import TicketDetailView from "@/components/TicketDetailView";

interface TicketPageProps {
  params: Promise<{ id: string }>;
}

export default async function TicketPage({ params }: TicketPageProps) {
  const { id } = await params;

  return (
    <main className="min-h-screen p-6 sm:p-10">
      <div className="mx-auto max-w-4xl">
        <TicketDetailView ticketId={id} />
      </div>
    </main>
  );
}
