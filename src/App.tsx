import React, { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { CATEGORIES, byCategory, byMonth, inMonth, toCsv, total, type Expense } from "./logic";

const KEY = "expenses-v1";
const euro = (value: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value);

function load(): Expense[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function Bars({ data }: { data: [string, number][] }) {
  const max = Math.max(...data.map(([, value]) => value), 1);
  return (
    <div className="bars">
      {data.map(([label, value]) => (
        <div key={label} className="bar">
          <span>{label}</span>
          <div><i style={{ width: `${(value / max) * 100}%` }} /></div>
          <b>{euro(value)}</b>
        </div>
      ))}
      {!data.length && <p className="muted">No data yet.</p>}
    </div>
  );
}

function App() {
  const [items, setItems] = useState<Expense[]>(load);
  const today = new Date().toISOString().slice(0, 10);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [filter, setFilter] = useState("All");

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(items)), [items]);

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setItems([
      { id: crypto.randomUUID(), date: data.date, category: data.category, note: data.note, amount: Number(data.amount) },
      ...items,
    ]);
    setMonth(data.date.slice(0, 7));
    form.reset();
  };

  const download = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([toCsv(items)], { type: "text/csv" }));
    link.download = "expenses.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const current = inMonth(items, month).sort((a, b) => b.date.localeCompare(a.date));
  const shown = filter === "All" ? current : current.filter((item) => item.category === filter);

  return (
    <main>
      <header>
        <h1>Expense Tracker</h1>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        <button onClick={download} disabled={!items.length}>Export CSV</button>
      </header>

      <form onSubmit={add}>
        <input name="date" type="date" defaultValue={today} required />
        <select name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input name="note" placeholder="Note" maxLength={80} />
        <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (€)" required />
        <button>Add</button>
      </form>

      <section className="grid">
        <div className="card">
          <h2>{month}: {euro(total(current))}</h2>
          <Bars data={byCategory(current)} />
        </div>
        <div className="card">
          <h2>Last 6 months</h2>
          <Bars data={byMonth(items).slice(-6)} />
        </div>
      </section>

      <div className="card">
        <select aria-label="Filter by category" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <table>
          <tbody>
            {shown.map((item) => (
              <tr key={item.id}>
                <td>{item.date}</td>
                <td>{item.category}</td>
                <td>{item.note}</td>
                <td className="num">{euro(item.amount)}</td>
                <td className="num">
                  <button onClick={() => setItems(items.filter((i) => i.id !== item.id))}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="muted">No expenses to show.</p>}
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
