import React, { useState, useRef, useEffect } from 'react';
import { FaSun, FaMoon, FaDesktop } from 'react-icons/fa';
import { useTheme } from '../../Contexts/ThemeContext';

export default function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  console.log('ThemeToggle rendered! theme:', theme, 'resolvedTheme:', resolvedTheme);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const themeOptions = [
    { value: 'light', label: 'Light', icon: FaSun, color: 'text-amber-500', inlineColor: '#c7b632' },
    { value: 'dark', label: 'Dark', icon: FaMoon, color: 'text-indigo-400', inlineColor: '#c7b632' }
  ];

  const getActiveIcon = () => {
    switch (theme) {
      case 'light': return <FaSun className="w-4 h-4 text-amber-500 transition-transform duration-300 hover:rotate-45" style={{ color: '#c7b632', width: '16px', height: '16px' }} />;
      case 'dark': return <FaMoon className="w-4 h-4 text-indigo-400 transition-transform duration-300 hover:-rotate-12" style={{ color: '#c7b632', width: '16px', height: '16px' }} />;
      default: return <FaSun className="w-4 h-4 text-amber-500" style={{ color: '#c7b632', width: '16px', height: '16px' }} />;
    }
  };

  return (
    <div className="relative font-[Inter]" ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          cursor: 'pointer',
          border: resolvedTheme === 'dark' ? '1px solid #334155' : '1px solid #cbd5e1',
          backgroundColor: resolvedTheme === 'dark' ? '#1e293b' : '#f1f5f9',
          outline: 'none',
          boxSizing: 'border-box'
        }}
        title={`Theme: ${theme} (resolved to ${resolvedTheme})`}
        aria-label="Toggle theme selection menu"
        aria-expanded={isOpen}
      >
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {getActiveIcon()}
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="absolute right-0 mt-2.5 w-40 rounded-xl bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 shadow-2xl z-50 overflow-hidden animate-slide-in"
          style={{
            position: 'absolute',
            right: 0,
            marginTop: '10px',
            width: '160px',
            borderRadius: '10px',
            backgroundColor: resolvedTheme === 'dark' ? '#0f172a' : '#ffffff',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            border: resolvedTheme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0',
            zIndex: 9999,
            padding: '6px',
            boxSizing: 'border-box'
          }}
        >
          <div className="p-1.5 space-y-1" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = theme === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => {
                    setTheme(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all duration-200 text-left ${
                    isSelected 
                      ? 'bg-amber-100 dark:bg-indigo-950/40 text-blue-600 dark:text-amber-300 font-medium'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                  }`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '8px 12px',
                    border: 'none',
                    borderRadius: '6px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '14px',
                    backgroundColor: isSelected 
                      ? (resolvedTheme === 'dark' ? 'rgba(199, 182, 50, 0.18)' : '#f3f0d2')
                      : 'transparent',
                    color: isSelected 
                      ? (resolvedTheme === 'dark' ? '#e8dc79' : '#04383f')
                      : (resolvedTheme === 'dark' ? '#e2e8f0' : '#374151'),
                    boxSizing: 'border-box'
                  }}
                >
                  <Icon className={`w-4 h-4 ${option.color} ${isSelected ? 'scale-110' : 'opacity-80'}`} style={{ color: option.inlineColor, width: '16px', height: '16px' }} />
                  <span style={{ fontFamily: '"Inter", sans-serif' }}>{option.label}</span>
                  {isSelected && (
                    <span 
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse"
                      style={{
                        marginLeft: 'auto',
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: '#c7b632'
                      }}
                    ></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
