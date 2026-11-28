import { db } from "./db";

const SEED_FLAG_KEY = "pennywise-demo-seeded";

function daysAgoIso(daysAgo: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

function monthDayIso(monthsAgo: number, day: number, hour = 11): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day, hour, 30, 0, 0);
  // Clamp to end of target month if day exceeds month length
  const expectedMonth = ((now.getMonth() - monthsAgo) % 12 + 12) % 12;
  if (target.getMonth() !== expectedMonth) {
    return new Date(now.getFullYear(), now.getMonth() - monthsAgo + 1, 0, hour, 30, 0, 0).toISOString();
  }
  return target.toISOString();
}

function buildMockDataset() {
  const now = new Date();
  const currentDay = now.getDate();

  const incomes = [
    // Current month
    {
      name: "Monthly Salary",
      amount: 85000,
      date: monthDayIso(0, Math.min(1, currentDay), 9),
    },
    {
      name: "Freelance UI Audit",
      amount: 18500,
      date: daysAgoIso(Math.min(3, Math.max(1, currentDay - 1)), 16),
    },
    // Previous 5 months
    { name: "Monthly Salary", amount: 85000, date: monthDayIso(1, 1, 9) },
    { name: "Design Sprint Bonus", amount: 12000, date: monthDayIso(1, 18, 15) },
    { name: "Monthly Salary", amount: 82000, date: monthDayIso(2, 1, 9) },
    { name: "Monthly Salary", amount: 82000, date: monthDayIso(3, 1, 9) },
    { name: "Side Project Payout", amount: 24000, date: monthDayIso(3, 14, 18) },
    { name: "Monthly Salary", amount: 80000, date: monthDayIso(4, 1, 9) },
    { name: "Monthly Salary", amount: 80000, date: monthDayIso(5, 1, 9) },
  ];

  const expenses = [
    // Current month (including Today, Yesterday, recent days)
    { name: "Specialty Coffee", amount: 420, date: daysAgoIso(0, 9) },
    { name: "Groceries & Fresh Produce", amount: 3480, date: daysAgoIso(1, 19) },
    {
      name: "Metro & Cab Commute",
      amount: 1650,
      date: daysAgoIso(Math.min(2, Math.max(0, currentDay - 1)), 18),
    },
    {
      name: "Dinner with Friends",
      amount: 2180,
      date: daysAgoIso(Math.min(4, Math.max(0, currentDay - 1)), 21),
    },
    {
      name: "Fiber Internet & Mobile",
      amount: 1499,
      date: monthDayIso(0, Math.min(5, currentDay), 12),
    },
    {
      name: "Electricity Bill",
      amount: 2640,
      date: monthDayIso(0, Math.min(4, currentDay), 11),
    },
    {
      name: "Cloud Subscriptions",
      amount: 1299,
      date: monthDayIso(0, Math.min(2, currentDay), 10),
    },
    {
      name: "House Rent",
      amount: 22000,
      date: monthDayIso(0, Math.min(2, currentDay), 10),
    },

    // 1 month ago
    { name: "House Rent", amount: 22000, date: monthDayIso(1, 2, 10) },
    { name: "Groceries & Pantry", amount: 6420, date: monthDayIso(1, 9, 19) },
    { name: "Weekend Train Trip", amount: 8900, date: monthDayIso(1, 15, 8) },
    { name: "Electricity & Utilities", amount: 3150, date: monthDayIso(1, 20, 11) },
    { name: "Dining & Takeout", amount: 4750, date: monthDayIso(1, 24, 21) },

    // 2 months ago (higher spend month to show ratio contrast)
    { name: "House Rent", amount: 22000, date: monthDayIso(2, 2, 10) },
    { name: "Annual Phone Upgrade", amount: 34900, date: monthDayIso(2, 11, 14) },
    { name: "Groceries & Pantry", amount: 5800, date: monthDayIso(2, 16, 18) },
    { name: "Utilities & Internet", amount: 4100, date: monthDayIso(2, 22, 11) },

    // 3 months ago
    { name: "House Rent", amount: 22000, date: monthDayIso(3, 2, 10) },
    { name: "Groceries & Pantry", amount: 6150, date: monthDayIso(3, 8, 18) },
    { name: "Gym Membership", amount: 4500, date: monthDayIso(3, 12, 9) },
    { name: "Flight Booking", amount: 11800, date: monthDayIso(3, 19, 16) },

    // 4 months ago
    { name: "House Rent", amount: 21000, date: monthDayIso(4, 2, 10) },
    { name: "Groceries & Pantry", amount: 5400, date: monthDayIso(4, 10, 18) },
    { name: "Medical & Pharmacy", amount: 2300, date: monthDayIso(4, 17, 13) },
    { name: "Dining & Coffee", amount: 3900, date: monthDayIso(4, 25, 20) },

    // 5 months ago
    { name: "House Rent", amount: 21000, date: monthDayIso(5, 2, 10) },
    { name: "Groceries & Pantry", amount: 5250, date: monthDayIso(5, 7, 18) },
    { name: "Desk Lamp & Ergonomics", amount: 6800, date: monthDayIso(5, 15, 14) },
    { name: "Utilities & Internet", amount: 3650, date: monthDayIso(5, 21, 11) },
  ];

  return { incomes, expenses };
}

export async function populateMockData(): Promise<void> {
  const { incomes, expenses } = buildMockDataset();
  await db.transaction("rw", db.expenses, db.incomes, async () => {
    await db.incomes.bulkAdd(incomes as never[]);
    await db.expenses.bulkAdd(expenses as never[]);
  });
  try {
    localStorage.setItem(SEED_FLAG_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

export async function seedMockDataIfEmpty(): Promise<void> {
  try {
    if (localStorage.getItem(SEED_FLAG_KEY) === "1") return;
  } catch {
    // Continue and check IndexedDB counts
  }

  const [expenseCount, incomeCount] = await Promise.all([
    db.expenses.count(),
    db.incomes.count(),
  ]);

  if (expenseCount === 0 && incomeCount === 0) {
    await populateMockData();
  } else {
    try {
      localStorage.setItem(SEED_FLAG_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }
}
