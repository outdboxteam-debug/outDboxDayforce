import React, { createContext, useContext } from 'react';
import {
  TIMEZONES,
  resolveIana,
  resolveAbbr,
  formatRecordDate,
  formatAttendanceTime,
  getCurrentTimeInZone
} from '../utils/timeZoneUtils';

const TimeZoneContext = createContext(undefined);

/**
 * TimeZoneProvider locks the application to India (IST) timezone.
 */
export const TimeZoneProvider = ({ children }) => {
  const timezone = 'IND';
  const ianaTimeZone = resolveIana(timezone);
  const timeZoneAbbr = resolveAbbr(timezone);

  const setTimeZone = () => {
    // Locked to IND (IST)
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
