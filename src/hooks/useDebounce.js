// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useState } from 'react';

// Custom hook: returns `value` only after it stopped changing for `delay` ms.
export default function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
