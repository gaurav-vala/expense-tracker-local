import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDownLeft01Icon,
  ArrowUpRight01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import {
  formatINR,
  formatTransactionDate,
  type CombinedTransaction,
} from "@/lib/finance";

interface TransactionRowProps {
  item: CombinedTransaction;
  isDeleting: boolean;
  onDelete: (item: CombinedTransaction) => void;
}

export default function TransactionRow({
  item,
  isDeleting,
  onDelete,
}: TransactionRowProps) {
  const isIncome = item.type === "income";
  const dateLabel = formatTransactionDate(item.date);

  return (
    <li
      className={`ga-row-enter flex items-center justify-between gap-3 py-3 transition-opacity duration-300 ${
        isDeleting ? "opacity-40 pointer-events-none" : ""
      }`}
    >
      <div className="flex items-center flex-1 min-w-0 gap-3">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-xl shrink-0 ${
            isIncome ? "text-income" : "text-danger"
          }`}
          style={{
            backgroundColor: isIncome
              ? "var(--ga-income-soft)"
              : "var(--ga-danger-soft)",
          }}
        >
          <HugeiconsIcon
            icon={isIncome ? ArrowDownLeft01Icon : ArrowUpRight01Icon}
            size={16}
            strokeWidth={2.1}
            aria-hidden="true"
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold tracking-tight truncate text-ink">
            {item.name}
          </p>
          {dateLabel && (
            <p className="text-xs truncate text-ink-muted tabular-nums">
              {dateLabel}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-sm font-semibold tracking-tight tabular-nums ${
            isIncome ? "text-income" : "text-danger"
          }`}
        >
          {isIncome ? "+" : "-"}
          {formatINR(item.amount)}
        </span>

        <button
          type="button"
          onClick={() => onDelete(item)}
          disabled={isDeleting}
          aria-label={`Delete ${item.name}`}
          className="flex items-center justify-center rounded-full h-7 w-7 shrink-0 ga-press ga-press-circle ga-hit-44 text-ink-dim hover:text-danger"
        >
          <HugeiconsIcon
            icon={Delete02Icon}
            size={14}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </div>
    </li>
  );
}
