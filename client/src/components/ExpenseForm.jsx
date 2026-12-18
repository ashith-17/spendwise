import { useState, useEffect } from "react";
import { CATEGORIES } from "../api.js";

const today = () => new Date().toISOString().slice(0, 10);
const blank = { title: "", amount: "", category: "Food", date: today() };

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10) } : blank);
  }, [editing]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onSubmit({ ...form, amount: Number(form.amount) });
    setSaving(false);
    if (ok && !editing) setForm(blank);
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <h2>{editing ? "Edit expense" : "Add expense"}</h2>
      <label>Title<input value={form.title} onChange={set("title")} maxLength={80} placeholder="Lunch at canteen" /></label>
      <label>Amount (₹)<input type="number" step="0.01" min="0" value={form.amount} onChange={set("amount")} /></label>
      <label>Category
        <select value={form.category} onChange={set("category")}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Date<input type="date" value={form.date} onChange={set("date")} /></label>
      <div className="row">
        <button className="primary" disabled={saving}>{editing ? "Save changes" : "Add expense"}</button>
        {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
