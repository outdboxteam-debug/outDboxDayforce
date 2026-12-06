import React from 'react';
import { useTimeZone } from '../../Contexts/TimeZoneContext';

/**
 * TimeZoneToggle renders an animated sliding toggle switch in the navbar.
 * It auto-detects if the user is in USA/India, and allows toggling with a smooth sliding thumb.
 */
export default function TimeZoneToggle() {
  const { timezone, setTimeZone, TIMEZONES } = useTimeZone();
  const isUSA = timezone === 'USA';

  const handleToggle = () => {
    setTimeZone(isUSA ? 'IND' : 'USA');
  };

  return (
    <div
      className="flex items-center gap-2 bg-gray-100/80 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-gray-200 dark:border-slate-700 font-[Inter] transition-all duration-200 select-none shadow-sm"
      title={`Active Timezone: ${TIMEZONES[timezone]?.fullLabel || timezone} (Click switch to change)`}
    >
      {/* IND Label */}
      <button
        type="button"
        onClick={() => setTimeZone('IND')}
        className={`flex items-center gap-1 text-xs font-semibold cursor-pointer transition-all ${
          !isUSA
            ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
            : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
        }`}
      >
        <span>🇮🇳</span>
        <span>IND</span>
      </button>

      {/* The Animated Sliding Switch */}
      <button
        type="button"
        role="switch"
        aria-checked={isUSA}
        aria-label="Toggle Timezone between IND and USA"
        onClick={handleToggle}
        className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer ${
          isUSA
            ? 'bg-blue-600 dark:bg-blue-500'
            : 'bg-emerald-600 dark:bg-emerald-500'
        }`}
      >
        <span className="sr-only">Toggle between IND and USA timezone</span>
        {/* Animated Sliding Thumb Knob */}
        <span
          className={`inline-flex items-center justify-center h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ease-out text-[10px] leading-none ${
            isUSA ? 'translate-x-6' : 'translate-x-1'
          }`}
        >
          {isUSA ? '🇺🇸' : '🇮🇳'}
        </span>
      </button>

      {/* USA Label */}
      <button
        type="button"
        onClick={() => setTimeZone('USA')}
        className={`flex items-center gap-1 text-xs font-semibold cursor-pointer transition-all ${
          isUSA
            ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
            : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
        }`}
      >
        <span>🇺🇸</span>
        <span>USA</span>
      </button>
    </div>
  );
}
