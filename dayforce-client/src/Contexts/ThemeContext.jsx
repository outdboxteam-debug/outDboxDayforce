import React, { createContext, useContext, useState, useEffect } from 'react';

// Create Theme Context
const ThemeContext = createContext(undefined);

/**
 * ThemeProvider provides theme management across the React Application.
 * It manages two states: 'light' and 'dark'.
 * - 'light' forces light mode.
 * - 'dark' forces dark mode.
 */
export const ThemeProvider = ({ children }) => {
  // Store the active theme setting: 'light' | 'dark'
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    
    // Retrieve manual preference from localStorage
    try {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
    } catch (error) {
      console.warn('Failed to retrieve theme from localStorage:', error);
    }
    
    return 'light'; // Default to light theme
  });

  // Keep resolvedTheme matching theme for backward compatibility
  const resolvedTheme = theme;

  // Manual theme selection method
  const setTheme = (newTheme) => {
    if (newTheme !== 'light' && newTheme !== 'dark') {
      console.error(`Invalid theme selection: "${newTheme}". Use "light" or "dark".`);
      return;
    }
    
    setThemeState(newTheme);
    
    try {
      localStorage.setItem('theme', newTheme);
    } catch (error) {
      console.warn('Failed to write theme to localStorage:', error);
    }
  };

  // Sync theme changes with DOM classList
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Custom hook to consume the Theme context in functional React components.
 * Returns { theme, resolvedTheme, setTheme }
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
