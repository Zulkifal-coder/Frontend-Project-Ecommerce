// Name: YOUR NAME | Reg No: YOUR-REG-NO
// A bar chart made only of div elements (no chart library).
// Bars with a value ABOVE `limit` are highlighted and marked with text (not colour only).
export default function BarChart({ title, data, limit, formatValue = String }) {
  const max = Math.max(1, limit, ...data.map((d) => d.value));
  const limitPos = (limit / max) * 100;
  return (
    <figure className="chart card">
      <figcaption><h2>{title}</h2></figcaption>
      {data.length === 0 ? (
        <p className="muted">No data yet.</p>
      ) : (
        <ul className="bars">
          {data.map((d) => {
            const over = d.value > limit;
            return (
              <li key={d.label} className="bar-row">
                <span className="bar-label">{d.label}</span>
                <span className="bar-track">
                  <span className={`bar ${over ? 'bar-over' : ''}`} style={{ width: `${(d.value / max) * 100}%` }} />
                  <span className="bar-limit" style={{ left: `${limitPos}%` }} aria-hidden="true" />
                </span>
                <span className="bar-value">{formatValue(d.value)}{over && <span className="over-text"> over limit</span>}</span>
              </li>
            );
          })}
        </ul>
      )}
    </figure>
  );
}
