// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createContext, useContext, useEffect, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [saved, setTheme] = useLocalStorage('souq-theme', 'light');
  const theme = saved === 'dark' ? 'dark' : 'light'; // ignore any other saved value
  // CSS reads the colours from variables that depend on this attribute (C16).
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const value = useMemo(() => ({ theme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark') }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
