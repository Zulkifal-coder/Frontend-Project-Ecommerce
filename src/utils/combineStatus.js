// Name: YOUR NAME | Reg No: YOUR-REG-NO
// Merges the status of several slices into one: failed > loading > succeeded.
export default function combineStatus(...statuses) {
  if (statuses.includes('failed')) return 'failed';
  if (statuses.some((s) => s === 'idle' || s === 'loading')) return 'loading';
  return 'succeeded';
}
