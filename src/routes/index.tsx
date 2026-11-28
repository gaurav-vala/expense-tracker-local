import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useAppContext } from "@/lib/appContext";
import { getAvailableMonths, getCurrentMonthPeriod } from "@/lib/finance";
import CombinedList from "@/components/CombinedList";
import ExpenseData from "@/components/ListExpense";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { selectedMonth } = useAppContext();
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const incomes = useLiveQuery(() => db.incomes.toArray(), []) ?? [];

  const activePeriod = useMemo(() => {
    if (selectedMonth === "current") return getCurrentMonthPeriod();
    const months = getAvailableMonths(expenses, incomes);
    return (
      months.find((m) => m.key === selectedMonth) ?? getCurrentMonthPeriod()
    );
  }, [selectedMonth, expenses, incomes]);

  return (
    <main className="flex flex-col flex-1 w-full max-w-6xl min-h-0 mx-auto lg:grid lg:grid-cols-12 lg:gap-6 lg:px-6 lg:py-5">
      {/* Hero Balance Card first on mobile & primary left column on desktop */}
      <ExpenseData />
      <CombinedList period={activePeriod} />
    </main>
  );
}
