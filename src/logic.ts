export type Expense = { id: string; date: string; category: string; note: string; amount: number };

export const CATEGORIES = ["Rent", "Groceries", "Transport", "Study", "Fun", "Other"];

const round = (value: number) => Math.round(value * 100) / 100;

export const total = (items: Expense[]) => round(items.reduce((sum, item) => sum + item.amount, 0));

export const inMonth = (items: Expense[], month: string) => items.filter((item) => item.date.startsWith(month));

export function byCategory(items: Expense[]): [string, number][] {
  const sums = new Map<string, number>();
  for (const item of items) sums.set(item.category, (sums.get(item.category) ?? 0) + item.amount);
  return [...sums].map(([name, sum]): [string, number] => [name, round(sum)]).sort((a, b) => b[1] - a[1]);
}

export function byMonth(items: Expense[]): [string, number][] {
  const months = [...new Set(items.map((item) => item.date.slice(0, 7)))].sort();
  return months.map((month) => [month, total(inMonth(items, month))]);
}

export function toCsv(items: Expense[]): string {
  // Quote every text cell and neutralise spreadsheet formulas
  const cell = (value: string) => `"${value.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = items.map((i) => [i.date, cell(i.category), cell(i.note), i.amount.toFixed(2)].join(","));
  return ["date,category,note,amount", ...rows].join("\n");
}
