import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/localStorage';

const ThemeContext = createContext(null);
const THEME_KEY = 'mc_theme_v1';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => loadFromStorage(THEME_KEY, 'light'));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveToStorage(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
