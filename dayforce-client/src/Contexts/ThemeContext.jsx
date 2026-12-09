import React, { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext(undefined);

/**
 * ThemeProvider locks the application to the dark theme.
 */
export const ThemeProvider = ({ children }) => {
  const theme = 'dark';
  const resolvedTheme = 'dark';

  const setTheme = () => {
    // Dark theme only
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    try {
      localStorage.setItem('theme', 'dark');
    } catch (error) {
      console.warn('Failed to persist dark theme:', error);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
