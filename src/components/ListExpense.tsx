import { useEffect, useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Analytics01Icon,
  ArrowDownLeft01Icon,
  ArrowUpRight01Icon,
  MinusSignIcon,
  Refresh01Icon,
} from "@hugeicons/core-free-icons";
import FloatingSheet from "@/components/FloatingSheet";
import { db } from "@/lib/db";
import { useAppContext } from "@/lib/appContext";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";
import {
  computeSixMonthBreakdown,
  formatINR,
  getAvailableMonths,
  getCurrentMonthPeriod,
  getMonthBoundaries,
  getMonthKey,
  type FinancialStats,
  type MonthlyData,
} from "@/lib/finance";

export default function ExpenseData() {
  const [showSixMonthsSheet, setShowSixMonthsSheet] = useState(false);
  const { selectedMonth, setSelectedMonth, openAddSheet } = useAppContext();

  const expenses = useLiveQuery(() => db.expenses.toArray(), []);
  const incomes = useLiveQuery(() => db.incomes.toArray(), []);

  const availableMonths = useMemo(() => {
    if (!expenses || !incomes) return [];
    return getAvailableMonths(expenses, incomes);
  }, [expenses, incomes]);

  const selectedPeriod = useMemo(() => {
    if (selectedMonth === "current") {
      return getCurrentMonthPeriod();
    }
    return (
      availableMonths.find((m) => m.key === selectedMonth) ??
      getCurrentMonthPeriod()
    );
  }, [selectedMonth, availableMonths]);

  const filteredData = useMemo(() => {
    if (!expenses || !incomes) return { expenses: [], incomes: [] };
    const { start, end } = getMonthBoundaries(
      selectedPeriod.year,
      selectedPeriod.month
    );

    return {
      expenses: expenses.filter((e) => {
        const d = new Date(e.date);
        return d >= start && d <= end;
      }),
      incomes: incomes.filter((i) => {
        const d = new Date(i.date);
        return d >= start && d <= end;
      }),
    };
  }, [expenses, incomes, selectedPeriod]);

  const stats: FinancialStats = useMemo(() => {
    const totalExpenses = filteredData.expenses.reduce(
      (sum, e) => sum + e.amount,
      0
    );
    const totalIncomes = filteredData.incomes.reduce(
      (sum, i) => sum + i.amount,
      0
    );
    const remainingIncome = totalIncomes - totalExpenses;
    const savingsRate =
      totalIncomes > 0 ? (remainingIncome / totalIncomes) * 100 : 0;
    const expenseRatio =
      totalIncomes > 0 ? (totalExpenses / totalIncomes) * 100 : 0;

    return {
      totalIncomes,
      totalExpenses,
      remainingIncome,
      savingsRate,
      expenseRatio,
      isHealthy: savingsRate >= 20 && expenseRatio <= 80,
    };
  }, [filteredData]);

  const monthlyBreakdown = useMemo<MonthlyData[]>(() => {
    if (!expenses || !incomes) return [];
    return computeSixMonthBreakdown(expenses, incomes);
  }, [expenses, incomes]);

  useEffect(() => {
    if (selectedMonth !== "current") return;
    const currentMonthKey = getMonthKey(new Date());
    const interval = window.setInterval(() => {
      if (getMonthKey(new Date()) !== currentMonthKey) {
        setSelectedMonth("current");
      }
    }, 60000);
    return () => window.clearInterval(interval);
  }, [selectedMonth, setSelectedMonth]);

  const { rendered: ratioRendered, visible: ratioVisible } =
    useAnimatedPresence(stats.totalIncomes > 0, 340);

  const isDeficit = stats.remainingIncome < 0;
  const clampedSpent = Math.min(Math.max(stats.expenseRatio, 0), 100);
  const remainingPercent = Math.max(0, 100 - Math.round(stats.expenseRatio));

  return (
    <>
      <div
        className="px-3 pt-1 pb-2 shrink-0 lg:p-0 lg:col-span-5 lg:flex"
        style={{
          paddingLeft: "max(12px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(12px, env(safe-area-inset-right, 0px))",
        }}
      >
        <section
          aria-label="Remaining balance and quick actions"
          className="w-full p-4 rounded-card bg-card lg:flex lg:flex-col lg:justify-between lg:rounded-stage lg:p-6"
        >
          <div>
            {/* Card Header */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-ink-muted">
                {isDeficit ? "Over Budget" : "Remaining Balance"}
              </span>

              <button
                type="button"
                onClick={() => setShowSixMonthsSheet(true)}
                aria-haspopup="dialog"
                aria-expanded={showSixMonthsSheet}
                className="inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-semibold rounded-full ga-press ga-btn-secondary text-ink-secondary"
              >
                <HugeiconsIcon
                  icon={Analytics01Icon}
                  size={13}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>6-Month</span>
              </button>
            </div>

            {/* Hero Remaining Amount — primary psychological focal point */}
            <div className="mt-2">
              <p
                className={`text-4xl lg:text-5xl font-bold tracking-tight tabular-nums ${
                  isDeficit ? "text-danger" : "text-ink"
                }`}
              >
                {isDeficit ? "-" : ""}
                {formatINR(Math.abs(stats.remainingIncome))}
              </p>
              <p className="mt-1 text-xs font-medium text-ink-muted tabular-nums">
                {stats.totalIncomes > 0
                  ? isDeficit
                    ? `Exceeded income by ${formatINR(
                        Math.abs(stats.remainingIncome)
                      )}`
                    : `${remainingPercent}% of ${formatINR(
                        stats.totalIncomes
                      )} left`
                  : `Balance for ${selectedPeriod.display}`}
              </p>
            </div>

            {/* Remaining vs Spent Progress Bar (Red = Spent) */}
            {ratioRendered && (
              <div data-open={ratioVisible} className="ga-reveal">
                <div className="ga-reveal-inner">
                  <div className="pt-3.5">
                    <div
                      className="w-full h-1.5 overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--ga-range-track)" }}
                    >
                      <div
                        className="h-full transition-all duration-700 ease-out rounded-full bg-danger"
                        style={{ width: `${clampedSpent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1.5 text-xs tabular-nums">
                      <span className="font-semibold text-danger">
                        {stats.expenseRatio.toFixed(0)}% spent
                      </span>
                      <span className="font-semibold text-ink-secondary">
                        {remainingPercent}% left
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Income vs Expenses Stat Tiles */}
            <div className="grid grid-cols-2 gap-2 mt-3.5">
              <div className="px-3 py-2.5 rounded-tile bg-elevated">
                <div className="flex items-center gap-1">
                  <HugeiconsIcon
                    icon={ArrowDownLeft01Icon}
                    size={13}
                    strokeWidth={2.2}
                    className="text-income"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-ink-muted">
                    Income
                  </span>
                </div>
                <p className="mt-0.5 text-base font-bold tracking-tight text-income tabular-nums">
                  {formatINR(stats.totalIncomes)}
                </p>
              </div>

              <div className="px-3 py-2.5 rounded-tile bg-elevated">
                <div className="flex items-center gap-1">
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={13}
                    strokeWidth={2.2}
                    className="text-danger"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-ink-muted">
                    Expenses
                  </span>
                </div>
                <p className="mt-0.5 text-base font-bold tracking-tight text-danger tabular-nums">
                  {formatINR(stats.totalExpenses)}
                </p>
              </div>
            </div>

            {/* Desktop Recent Months */}
            <div className="hidden lg:block lg:mt-4">
              <p className="mb-2 text-xs font-semibold tracking-wider uppercase text-ink-muted">
                Recent Months
              </p>
              <div className="px-3.5 py-1 rounded-tile bg-inset">
                {monthlyBreakdown.slice(-4).map((m, idx) => (
                  <div key={m.monthKey}>
                    {idx > 0 && <div className="h-px bg-divider" />}
                    <button
                      type="button"
                      onClick={() => {
                        const currentKey = getMonthKey(new Date());
                        setSelectedMonth(
                          m.monthKey === currentKey ? "current" : m.monthKey
                        );
                      }}
                      className="flex items-center justify-between w-full py-2 text-left ga-press"
                    >
                      <span className="text-xs font-semibold text-ink">
                        {m.month} {m.year}
                      </span>
                      <div className="flex items-center gap-3 text-xs tabular-nums">
                        <span className="text-income">
                          +{formatINR(m.income)}
                        </span>
                        <span className="text-danger">
                          -{formatINR(m.expense)}
                        </span>
                        <span
                          className={`font-bold ${
                            m.savings < 0 ? "text-danger" : "text-ink"
                          }`}
                        >
                          {m.savings < 0 ? "-" : ""}
                          {formatINR(Math.abs(m.savings))}
                        </span>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3.5 lg:pt-4">
            {selectedPeriod.isCurrentMonth ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openAddSheet("income")}
                  className="inline-flex items-center justify-center h-9 gap-1.5 px-3 text-xs font-semibold tracking-tight rounded-full ga-press ga-hit-44 ga-btn-income"
                >
                  <HugeiconsIcon
                    icon={Add01Icon}
                    size={14}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>Add Income</span>
                </button>

                <button
                  type="button"
                  onClick={() => openAddSheet("expense")}
                  className="inline-flex items-center justify-center h-9 gap-1.5 px-3 text-xs font-semibold tracking-tight rounded-full ga-press ga-hit-44 ga-btn-expense"
                >
                  <HugeiconsIcon
                    icon={MinusSignIcon}
                    size={14}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>Add Expense</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSelectedMonth("current")}
                className="inline-flex items-center justify-center w-full h-9 gap-1.5 text-xs font-semibold tracking-tight rounded-full ga-press ga-hit-44 ga-btn-secondary"
              >
                <HugeiconsIcon
                  icon={Refresh01Icon}
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Back to Current Month</span>
              </button>
            )}
          </div>
        </section>
      </div>

      <FloatingSheet
        open={showSixMonthsSheet}
        onClose={() => setShowSixMonthsSheet(false)}
        title="6-Month Summary"
        subtitle="Tap a month to inspect its ledger"
        titleId="six-month-sheet-title"
        closeLabel="Close 6-month summary"
      >
        <div className="px-4 py-1 rounded-tile bg-inset">
          {monthlyBreakdown.map((m, idx) => {
            const currentKey = getMonthKey(new Date());
            const isSelected = selectedPeriod.key === m.monthKey;
            return (
              <div key={m.monthKey}>
                {idx > 0 && <div className="h-px bg-divider" />}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonth(
                      m.monthKey === currentKey ? "current" : m.monthKey
                    );
                    setShowSixMonthsSheet(false);
                  }}
                  className="flex items-center justify-between w-full py-3 text-left ga-press"
                >
                  <span
                    className={`text-sm font-semibold tracking-tight ${
                      isSelected ? "text-accent" : "text-ink"
                    }`}
                  >
                    {m.month} {m.year}
                  </span>
                  <div className="flex items-center gap-3 text-xs tabular-nums">
                    <span className="font-medium text-income">
                      +{formatINR(m.income)}
                    </span>
                    <span className="font-medium text-danger">
                      -{formatINR(m.expense)}
                    </span>
                    <span
                      className={`min-w-16 text-right font-bold ${
                        m.savings < 0 ? "text-danger" : "text-ink"
                      }`}
                    >
                      {m.savings < 0 ? "-" : ""}
                      {formatINR(Math.abs(m.savings))}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </FloatingSheet>
    </>
  );
}
