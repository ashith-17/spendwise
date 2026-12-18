const money = (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (!expenses.length) return <p className="empty">No expenses yet. Add your first one using the form.</p>;
  return (
    <ul className="list">
      {expenses.map((x) => (
        <li key={x._id}>
          <div>
            <strong>{x.title}</strong>
            <span className="meta">{x.category}, {new Date(x.date).toLocaleDateString("en-IN")}</span>
          </div>
          <span className="amount">{money(x.amount)}</span>
          <div className="row">
            <button onClick={() => onEdit(x)}>Edit</button>
            <button className="danger" onClick={() => onDelete(x)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
export { money };
