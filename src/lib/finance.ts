import type { Expense, Income } from "./db";

export type TransactionType = "expense" | "income";

export interface CombinedTransaction {
  id: number;
  amount: number;
  name: string;
  date: string;
  type: TransactionType;
}

export interface MonthlyPeriod {
  key: string;
  display: string;
  shortDisplay: string;
  year: number;
  month: number;
  isCurrentMonth: boolean;
  count: number;
}

export interface FinancialStats {
  totalIncomes: number;
  totalExpenses: number;
  remainingIncome: number;
  savingsRate: number;
  expenseRatio: number;
  isHealthy: boolean;
}

export interface MonthlyData {
  month: string;
  year: number;
  income: number;
  expense: number;
  savings: number;
  monthKey: string;
}

export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function getCurrentMonthPeriod(count = 0): MonthlyPeriod {
  const now = new Date();
  return {
    key: getMonthKey(now),
    display: now.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
    shortDisplay: now.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    }),
    year: now.getFullYear(),
    month: now.getMonth(),
    isCurrentMonth: true,
    count,
  };
}

export function getAvailableMonths(
  expenses: Expense[],
  incomes: Income[]
): MonthlyPeriod[] {
  const counts = new Map<string, number>();
  const currentMonth = getCurrentMonthPeriod();
  counts.set(currentMonth.key, 0);

  for (const item of [...expenses, ...incomes]) {
    const date = new Date(item.date);
    if (!Number.isNaN(date.getTime())) {
      const key = getMonthKey(date);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, count]) => {
      const [yearStr, monthStr] = key.split("-");
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10) - 1;
      const date = new Date(year, month, 1);
      return {
        key,
        display: date.toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        }),
        shortDisplay: date.toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        }),
        year,
        month,
        isCurrentMonth: key === currentMonth.key,
        count,
      };
    });
}

export function getMonthBoundaries(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

export function computeStats(
  expenses: Expense[],
  incomes: Income[]
): FinancialStats {
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalIncomes = incomes.reduce((sum, item) => sum + item.amount, 0);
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
}

export function computeSixMonthBreakdown(
  expenses: Expense[],
  incomes: Income[]
): MonthlyData[] {
  const months: MonthlyData[] = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const { start, end } = getMonthBoundaries(
      targetDate.getFullYear(),
      targetDate.getMonth()
    );

    const monthExpenses = expenses
      .filter((expense) => {
        const d = new Date(expense.date);
        return d >= start && d <= end;
      })
      .reduce((sum, expense) => sum + expense.amount, 0);

    const monthIncomes = incomes
      .filter((income) => {
        const d = new Date(income.date);
        return d >= start && d <= end;
      })
      .reduce((sum, income) => sum + income.amount, 0);

    months.push({
      month: targetDate.toLocaleDateString("en-IN", { month: "short" }),
      year: targetDate.getFullYear(),
      income: monthIncomes,
      expense: monthExpenses,
      savings: monthIncomes - monthExpenses,
      monthKey: getMonthKey(targetDate),
    });
  }

  return months;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTransactionDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfItem = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfItem.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== now.getFullYear() ? { year: "2-digit" } : {}),
  });
}

export function combineAndSortTransactions(
  expenses: Expense[],
  incomes: Income[]
): CombinedTransaction[] {
  const combined: CombinedTransaction[] = [
    ...expenses.map((expense) => ({
      ...expense,
      type: "expense" as const,
    })),
    ...incomes.map((income) => ({
      ...income,
      type: "income" as const,
    })),
  ];

  return combined.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}
