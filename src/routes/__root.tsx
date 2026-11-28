import { useMemo } from "react";
import {
  createRootRoute,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  BadgeIndianRupeeIcon,
  Calendar03Icon,
  HistoryIcon,
  Home01Icon,
} from "@hugeicons/core-free-icons";
import { db } from "@/lib/db";
import { AppProvider, useAppContext } from "@/lib/appContext";
import { getAvailableMonths, getCurrentMonthPeriod } from "@/lib/finance";
import ThemeToggle from "@/components/ThemeToggle";
import TransactionSheet from "@/components/TransactionSheet";
import PeriodSheet from "@/components/PeriodSheet";

function RootShell() {
  const {
    selectedMonth,
    addSheetMode,
    closeAddSheet,
    isPeriodSheetOpen,
    openPeriodSheet,
  } = useAppContext();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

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
    <div className="flex flex-col overflow-hidden h-dvh bg-canvas text-ink">
      <header
        className="z-30 shrink-0 bg-canvas"
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingLeft: "env(safe-area-inset-left, 0px)",
          paddingRight: "env(safe-area-inset-right, 0px)",
        }}
      >
        <div className="flex items-center justify-between max-w-6xl px-4 mx-auto h-14 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 ga-press">
            <div className="flex items-center justify-center text-white rounded-lg w-7 h-7 bg-accent shrink-0">
              <HugeiconsIcon
                icon={BadgeIndianRupeeIcon}
                size={16}
                strokeWidth={2.1}
                aria-hidden="true"
              />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-ink">
              Pennywise
            </h1>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {pathname === "/" && (
              <button
                type="button"
                onClick={openPeriodSheet}
                aria-haspopup="dialog"
                aria-expanded={isPeriodSheetOpen}
                className="inline-flex items-center h-8 gap-1.5 px-2.5 sm:px-3 text-xs font-semibold rounded-full ga-press ga-hit-44 ga-btn-header"
              >
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  size={13}
                  strokeWidth={2}
                  className="text-ink-muted"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {activePeriod.shortDisplay}
                </span>
              </button>
            )}

            <nav aria-label="Primary" className="flex items-center gap-1.5">
              <Link
                to="/"
                aria-label="Overview"
                aria-current={pathname === "/" ? "page" : undefined}
                className={`flex items-center justify-center rounded-full ga-press ga-press-circle ga-hit-44 h-8 w-8 sm:w-auto sm:px-3 sm:gap-1.5 text-xs font-semibold ${
                  pathname === "/"
                    ? "bg-ink text-canvas"
                    : "ga-btn-header text-ink-muted"
                }`}
              >
                <HugeiconsIcon
                  icon={Home01Icon}
                  size={15}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Overview</span>
              </Link>

              <Link
                to="/history"
                aria-label="History"
                aria-current={pathname === "/history" ? "page" : undefined}
                className={`flex items-center justify-center rounded-full ga-press ga-press-circle ga-hit-44 h-8 w-8 sm:w-auto sm:px-3 sm:gap-1.5 text-xs font-semibold ${
                  pathname === "/history"
                    ? "bg-ink text-canvas"
                    : "ga-btn-header text-ink-muted"
                }`}
              >
                <HugeiconsIcon
                  icon={HistoryIcon}
                  size={15}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">History</span>
              </Link>
            </nav>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <Outlet />

      <TransactionSheet mode={addSheetMode} onClose={closeAddSheet} />
      <PeriodSheet />
    </div>
  );
}

export const Route = createRootRoute({
  component: () => (
    <AppProvider>
      <RootShell />
    </AppProvider>
  ),
});
