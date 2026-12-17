// Name: YOUR NAME | Reg No: YOUR-REG-NO
export default function StatCard({ label, value, note }) {
  return (
    <div className="card stat">
      <p className="muted small">{label}</p>
      <p className="stat-value">{value}</p>
      {note && <p className="muted small">{note}</p>}
    </div>
  );
}
