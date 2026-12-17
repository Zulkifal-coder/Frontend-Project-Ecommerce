// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useState } from 'react';
import { now } from '../api/clock';

// Custom hook: returns the app-clock time and re-renders every second
// (and at once when the admin moves the clock).
export default function useNow(intervalMs = 1000) {
  const [time, setTime] = useState(now());
  useEffect(() => {
    const tick = () => setTime(now());
    const id = setInterval(tick, intervalMs);
    window.addEventListener('souq-clock-change', tick);
    return () => { // cleanup so no timer is left behind
      clearInterval(id);
      window.removeEventListener('souq-clock-change', tick);
    };
  }, [intervalMs]);
  return time;
}
