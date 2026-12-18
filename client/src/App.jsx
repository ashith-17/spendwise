import { useEffect, useState, useCallback } from "react";
import { api, CATEGORIES } from "./api.js";
import ExpenseForm from "./components/ExpenseForm.jsx";
import ExpenseList, { money } from "./components/ExpenseList.jsx";

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total: 0, byCategory: [] });
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.list(filter), api.summary()]);
      setExpenses(list);
      setSummary(sum);
      setError("");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  // Returns true on success so the form knows whether to reset.
  async function save(data) {
    try {
      editing ? await api.update(editing._id, data) : await api.create(data);
      setEditing(null);
      await load();
      return true;
    } catch (e) { setError(e.message); return false; }
  }

  async function remove(x) {
    if (!window.confirm(`Delete "${x.title}"?`)) return;
    try { await api.remove(x._id); await load(); } catch (e) { setError(e.message); }
  }

  return (
    <main>
      <header>
        <h1>Spendwise</h1>
        <p className="total">Total spent <strong>{money(summary.total)}</strong></p>
      </header>
      {error && <div role="alert" className="error">{error}</div>}
      <div className="layout">
        <aside>
          <ExpenseForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
          <div className="panel">
            <h2>By category</h2>
            {summary.byCategory.length === 0 && <p className="empty">Nothing to summarise yet.</p>}
            {summary.byCategory.map((c) => (
              <div className="bar" key={c.category}>
                <span>{c.category}</span>
                <span className="track"><span style={{ width: `${(c.total / summary.total) * 100}%` }} /></span>
                <span>{money(c.total)}</span>
              </div>
            ))}
          </div>
        </aside>
        <section className="panel">
          <div className="row between">
            <h2>Expenses</h2>
            <select aria-label="Filter by category" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          {loading ? <p className="empty">Loading…</p> : <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={remove} />}
        </section>
      </div>
    </main>
  );
}
