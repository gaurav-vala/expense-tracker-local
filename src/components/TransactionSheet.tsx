import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { db } from "@/lib/db";
import type { SheetMode } from "@/lib/appContext";
import FloatingSheet from "@/components/FloatingSheet";

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2500, 5000];

interface TransactionSheetProps {
  mode: SheetMode | null;
  onClose: () => void;
}

export default function TransactionSheet({
  mode,
  onClose,
}: TransactionSheetProps) {
  const isOpen = mode !== null;
  const [activeMode, setActiveMode] = useState<SheetMode>("expense");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode) {
      setActiveMode(mode);
      setName("");
      setAmount("");
      setError(null);
      setSubmitting(false);
    }
  }, [mode]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
      if (error) setError(null);
    }
  };

  const handleQuickAdd = (delta: number) => {
    const current = parseFloat(amount) || 0;
    setAmount(String(current + delta));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericAmount = parseFloat(amount);

    if (!trimmedName) {
      setError(
        activeMode === "expense"
          ? "Enter a name for this expense."
          : "Enter a source for this income."
      );
      nameInputRef.current?.focus();
      return;
    }

    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        amount: numericAmount,
        date: new Date().toISOString(),
      };
      if (activeMode === "expense") {
        await db.expenses.add(payload);
      } else {
        await db.incomes.add(payload);
      }
      onClose();
    } catch {
      setError("Could not save entry. Please try again.");
      setSubmitting(false);
    }
  };

  const isExpense = activeMode === "expense";

  return (
    <FloatingSheet
      open={isOpen}
      onClose={onClose}
      title={isExpense ? "Add Expense" : "Add Income"}
      subtitle={
        isExpense
          ? "Record an outgoing payment locally"
          : "Record incoming earnings locally"
      }
      titleId="transaction-sheet-title"
      closeLabel="Close transaction sheet"
    >
      <div className="grid grid-cols-2 gap-1.5 p-1 mb-4 rounded-full bg-inset">
        {(["expense", "income"] as const).map((entryType) => {
          const active = activeMode === entryType;
          return (
            <button
              key={entryType}
              type="button"
              onClick={() => {
                setActiveMode(entryType);
                setError(null);
              }}
              className={`h-8 rounded-full text-xs font-semibold tracking-tight ga-press ${
                active ? "bg-ink text-canvas" : "text-ink-secondary"
              }`}
            >
              {entryType === "expense" ? "Expense" : "Income"}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="tx-name"
            className="block text-xs font-semibold tracking-wider uppercase text-ink-muted"
          >
            {isExpense ? "Expense Name" : "Income Source"}
          </label>
          <input
            ref={nameInputRef}
            id="tx-name"
            type="text"
            autoComplete="off"
            placeholder={
              isExpense ? "Groceries, Coffee, Rent" : "Salary, Freelance"
            }
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            className="w-full h-12 px-4 text-sm font-medium border-none rounded-tile bg-elevated text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="tx-amount"
            className="block text-xs font-semibold tracking-wider uppercase text-ink-muted"
          >
            Amount
          </label>
          <div className="relative flex items-center">
            <span className="absolute text-base font-bold pointer-events-none select-none left-4 text-ink-muted">
              ₹
            </span>
            <input
              id="tx-amount"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={handleAmountChange}
              className="w-full h-12 pr-4 text-base font-bold border-none pl-9 tabular-nums rounded-tile bg-elevated text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>

          <div className="flex gap-1.5 pt-1 overflow-x-auto fp-no-scrollbar snap-x snap-proximity">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAdd(val)}
                className="inline-flex items-center h-7 gap-1 px-2.5 text-xs font-semibold rounded-full shrink-0 snap-start tabular-nums ga-press ga-btn-secondary"
              >
                <HugeiconsIcon
                  icon={Add01Icon}
                  size={12}
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                ₹{val.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center justify-center w-full h-10 gap-1.5 text-xs font-semibold tracking-tight rounded-full ga-press ga-hit-44 ${
              isExpense ? "ga-btn-danger-solid" : "ga-btn-primary"
            }`}
          >
            <HugeiconsIcon
              icon={Tick02Icon}
              size={15}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            {submitting
              ? "Saving..."
              : isExpense
              ? "Save Expense"
              : "Save Income"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-full text-xs font-semibold tracking-tight rounded-full h-9 ga-press ga-hit-44 ga-btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </FloatingSheet>
  );
}
