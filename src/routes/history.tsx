import { createFileRoute } from "@tanstack/react-router";
import CombinedList from "@/components/CombinedList";

export const Route = createFileRoute("/history")({
  component: HistoryPage,
});

function HistoryPage() {
  return (
    <main className="flex flex-col flex-1 w-full max-w-3xl min-h-0 mx-auto lg:px-6 lg:py-5">
      <CombinedList enableSearch fullWidth />
    </main>
  );
}
