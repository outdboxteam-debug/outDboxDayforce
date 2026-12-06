import React, { createContext, useContext, useState } from 'react';
import {
  TIMEZONES,
  detectLocationTimezone,
  resolveIana,
  resolveAbbr,
  formatRecordDate,
  formatAttendanceTime,
  getCurrentTimeInZone
} from '../utils/timeZoneUtils';

const TimeZoneContext = createContext(undefined);

/**
 * TimeZoneProvider manages the active global timezone ('IND' or 'USA').
 * Auto-detects user location: if local is USA, defaults to USA, but allows manual toggle to IND.
 */
export const TimeZoneProvider = ({ children }) => {
  const [timezone, setTimezoneState] = useState(() => {
    return detectLocationTimezone();
  });

  const ianaTimeZone = resolveIana(timezone);
  const timeZoneAbbr = resolveAbbr(timezone);

  const setTimeZone = (newTz) => {
    const val = (newTz || '').toUpperCase();
    if (val !== 'IND' && val !== 'USA') {
      console.error(`Invalid timezone selection: "${newTz}". Use "IND" or "USA".`);
      return;
    }

    setTimezoneState(val);

    try {
      localStorage.setItem('app_timezone', val);
    } catch (err) {
      console.warn('Failed to save timezone preference to localStorage:', err);
    }
  };

  const formatAttendance = (timeValue, baseDate = null, includeAbbr = false) => {
    return formatAttendanceTime(timeValue, baseDate, timezone, includeAbbr);
  };

  const formatDate = (dateValue) => {
    return formatRecordDate(dateValue);
  };

  const getCurrentTime = () => {
    return getCurrentTimeInZone(timezone);
  };

  return (
    <TimeZoneContext.Provider
      value={{
        timezone,
        setTimeZone,
        ianaTimeZone,
        timeZoneAbbr,
        formatAttendanceTime: formatAttendance,
        formatRecordDate: formatDate,
        getCurrentTime,
        TIMEZONES
      }}
    >
      {children}
    </TimeZoneContext.Provider>
  );
};

export const useTimeZone = () => {
  const context = useContext(TimeZoneContext);
  if (context === undefined) {
    throw new Error('useTimeZone must be used within a TimeZoneProvider');
  }
  return context;
};
