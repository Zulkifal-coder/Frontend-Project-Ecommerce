// Name: YOUR NAME | Reg No: YOUR-REG-NO
// Small helpers that only DISPLAY values. Time rules never use these.
export const formatRs = (n) => `Rs ${Number(n).toLocaleString('en-US')}`;

export const formatDateTime = (ms) =>
  new Date(ms).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

// 605000 ms -> "10:05"
export function formatCountdown(ms) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
