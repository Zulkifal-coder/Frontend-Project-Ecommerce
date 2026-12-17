// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useState } from 'react';

// Custom hook: like useState, but the value is also saved in localStorage.
// A broken saved value is ignored, so the app never crashes on bad storage.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initialValue : JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
  }, [key, value]);
  return [value, setValue];
}
