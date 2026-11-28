import { useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import FloatingSheet from "@/components/FloatingSheet";
import { db } from "@/lib/db";
import { useAppContext } from "@/lib/appContext";
import { getAvailableMonths } from "@/lib/finance";

export default function PeriodSheet() {
  const {
    isPeriodSheetOpen,
    closePeriodSheet,
    selectedMonth,
    setSelectedMonth,
  } = useAppContext();

  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const incomes = useLiveQuery(() => db.incomes.toArray(), []) ?? [];

  const availableMonths = useMemo(
    () => getAvailableMonths(expenses, incomes),
    [expenses, incomes]
  );

  return (
    <FloatingSheet
      open={isPeriodSheetOpen}
      onClose={closePeriodSheet}
      title="Billing Period"
      subtitle="Switch month to review past income & spending"
      titleId="period-sheet-title"
      closeLabel="Close period sheet"
    >
      <div className="px-4 py-1 overflow-y-auto max-h-80 fp-no-scrollbar rounded-tile bg-inset">
        {availableMonths.map((period, index) => {
          const active =
            (selectedMonth === "current" && period.isCurrentMonth) ||
            selectedMonth === period.key;

          return (
            <div key={period.key}>
              {index > 0 && <div className="h-px bg-divider" />}
              <button
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setSelectedMonth(
                    period.isCurrentMonth ? "current" : period.key
                  );
                  closePeriodSheet();
                }}
                className="flex items-center justify-between w-full py-3 text-left ga-press"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    size={17}
                    strokeWidth={1.9}
                    className={active ? "text-accent" : "text-ink-muted"}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-sm font-semibold tracking-tight truncate ${
                      active ? "text-accent" : "text-ink"
                    }`}
                  >
                    {period.display}
                  </span>
                  {period.isCurrentMonth && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-pill-subtle text-ink-muted">
                      Current
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-ink-muted tabular-nums">
                    {period.count} {period.count === 1 ? "entry" : "entries"}
                  </span>
                  {active && (
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      size={16}
                      strokeWidth={2.2}
                      className="text-accent"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </FloatingSheet>
  );
}
