import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  ReceiptIndianRupeeIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { db } from "@/lib/db";
import { populateMockData } from "@/lib/seedMockData";
import {
  combineAndSortTransactions,
  getMonthBoundaries,
  type CombinedTransaction,
  type MonthlyPeriod,
} from "@/lib/finance";
import TransactionRow from "./TransactionRow";

type FilterType = "all" | "expense" | "income";

interface CombinedListProps {
  period?: MonthlyPeriod;
  enableSearch?: boolean;
  fullWidth?: boolean;
}

export default function CombinedList({
  period,
  enableSearch = false,
  fullWidth = false,
}: CombinedListProps) {
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingKeys, setDeletingKeys] = useState<Set<string>>(new Set());

  const expenses = useLiveQuery(() => db.expenses.toArray(), []);
  const incomes = useLiveQuery(() => db.incomes.toArray(), []);

  const isLoading = expenses === undefined || incomes === undefined;

  const transactions = useMemo<CombinedTransaction[]>(() => {
    if (!expenses || !incomes) return [];

    let combined = combineAndSortTransactions(expenses, incomes);

    if (period) {
      const { start, end } = getMonthBoundaries(period.year, period.month);
      combined = combined.filter((item) => {
        const d = new Date(item.date);
        return d >= start && d <= end;
      });
    }

    if (filterType !== "all") {
      combined = combined.filter((item) => item.type === filterType);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      combined = combined.filter((item) =>
        item.name.toLowerCase().includes(q)
      );
    }

    return combined;
  }, [expenses, incomes, period, filterType, searchQuery]);

  const handleDelete = async (item: CombinedTransaction) => {
    const key = `${item.type}-${item.id}`;
    if (deletingKeys.has(key)) return;

    setDeletingKeys((prev) => new Set(prev).add(key));
    try {
      if (item.type === "income") {
        await db.incomes.delete(item.id);
      } else {
        await db.expenses.delete(item.id);
      }
    } finally {
      setDeletingKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  return (
    <section
      aria-label="Transactions"
      className={`flex flex-col flex-1 min-h-0 px-4 pt-1.5 lg:rounded-stage lg:bg-surface lg:p-6 ${
        fullWidth ? "" : "lg:col-span-7"
      }`}
      style={{
        paddingBottom: "max(10px, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center min-w-0 gap-2">
          <h2 className="text-sm font-bold tracking-tight truncate text-ink">
            {period ? period.display : "All Transactions"}
          </h2>
          {transactions.length > 0 && (
            <span className="text-xs font-medium text-ink-muted tabular-nums shrink-0">
              {transactions.length}
            </span>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="Filter transactions"
          className="inline-flex items-center p-0.5 rounded-full bg-card lg:bg-elevated shrink-0"
        >
          {(
            [
              { value: "all", label: "All" },
              { value: "expense", label: "Expenses" },
              { value: "income", label: "Income" },
            ] as const
          ).map((tab) => {
            const active = filterType === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFilterType(tab.value)}
                className={`ga-press h-7 px-2.5 rounded-full text-xs font-semibold tracking-tight ${
                  active
                    ? "bg-elevated lg:bg-card text-ink"
                    : "text-ink-muted"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {enableSearch && (
        <div className="relative mt-3 shrink-0">
          <HugeiconsIcon
            icon={Search01Icon}
            size={16}
            strokeWidth={2}
            className="absolute -translate-y-1/2 pointer-events-none left-3.5 top-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions..."
            aria-label="Search transactions"
            className="w-full pl-10 pr-10 text-sm font-medium border-none h-11 rounded-tile bg-card lg:bg-elevated text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-accent/45"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute flex items-center justify-center -translate-y-1/2 rounded-full right-2 top-1/2 h-7 w-7 ga-press ga-press-circle ga-hit-44 ga-btn-frosted"
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={13}
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      )}

      <div className="flex-1 min-h-0 mt-3 overflow-y-auto fp-no-scrollbar">
        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-16 rounded-tile bg-card lg:bg-elevated animate-pulse"
              />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex items-center justify-center h-full min-h-44">
            <div className="flex flex-col items-center justify-center w-full max-w-xs px-6 py-8 text-center ga-artboard rounded-tile">
              <HugeiconsIcon
                icon={ReceiptIndianRupeeIcon}
                size={24}
                strokeWidth={1.75}
                className="mb-2.5 text-ink-muted"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold tracking-tight text-ink">
                No Activity
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {searchQuery
                  ? "No entries match your search"
                  : filterType === "all"
                  ? "Add income or expenses below"
                  : `No ${filterType} entries in this period`}
              </p>
              {!searchQuery &&
                filterType === "all" &&
                (expenses?.length ?? 0) === 0 &&
                (incomes?.length ?? 0) === 0 && (
                  <button
                    type="button"
                    onClick={() => void populateMockData()}
                    className="mt-4 h-8 px-3.5 text-xs font-semibold rounded-full ga-press ga-hit-44 ga-btn-secondary"
                  >
                    Load Sample Data
                  </button>
                )}
            </div>
          </div>
        ) : (
          <div className="px-4 py-1 mb-2 rounded-card bg-card lg:bg-elevated ga-preview-enter">
            <ul>
              {transactions.map((item, idx) => (
                <div key={`${item.type}-${item.id}`}>
                  {idx > 0 && <div className="h-px bg-divider" />}
                  <TransactionRow
                    item={item}
                    isDeleting={deletingKeys.has(`${item.type}-${item.id}`)}
                    onDelete={handleDelete}
                  />
                </div>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
