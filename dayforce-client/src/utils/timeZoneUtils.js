/**
 * Timezone configurations and helper utilities.
 * 
 * Preserves the Indian business work date (e.g. 24 Nov) while accurately
 * converting check-in and check-out timestamps to the active timezone.
 */

export const TIMEZONES = {
  IND: {
    id: 'IND',
    label: 'IND',
    fullLabel: 'India (IST)',
    iana: 'Asia/Kolkata',
    abbr: 'IST',
    flag: '🇮🇳'
  },
  USA: {
    id: 'USA',
    label: 'USA',
    fullLabel: 'USA (EST)',
    iana: 'America/New_York',
    abbr: 'EST',
    flag: '🇺🇸'
  }
};

/**
 * Automatically detects whether the user's browser location / timezone is in the USA.
 * Returns 'USA' if in the Americas/US timezone; otherwise defaults to 'IND'.
 */
export const detectLocationTimezone = () => {
  try {
    // 1. Check saved manual selection in localStorage first
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_timezone');
      if (saved === 'IND' || saved === 'USA') {
        return saved;
      }
    }

    // 2. Auto-detect from browser's local timezone
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (
      browserTz.startsWith('America/') ||
      browserTz.startsWith('US/') ||
      ['EST', 'EDT', 'CST', 'CDT', 'MST', 'MDT', 'PST', 'PDT'].includes(browserTz)
    ) {
      return 'USA';
    }
  } catch (err) {
    console.warn('Could not detect browser timezone:', err);
  }

  // Default to IND
  return 'IND';
};

/**
 * Returns the IANA timezone string for the given timezone key.
 */
export const resolveIana = (tzKey) => {
  const normalized = (tzKey || '').toUpperCase();
  if (normalized === 'USA' || normalized === 'AMERICA/NEW_YORK' || normalized === 'EST') {
    return TIMEZONES.USA.iana;
  }
  return TIMEZONES.IND.iana;
};

/**
 * Returns display abbreviation ('IST' or 'EST') for the given timezone key.
 */
export const resolveAbbr = (tzKey) => {
  const normalized = (tzKey || '').toUpperCase();
  if (normalized === 'USA' || normalized === 'AMERICA/NEW_YORK' || normalized === 'EST') {
    return TIMEZONES.USA.abbr;
  }
  return TIMEZONES.IND.abbr;
};

/**
 * Formats the business work date (e.g., "24 Nov 2026").
 * 
 * CRITICAL RULE:
 * The attendance work date is logged in India (IST).
 * When USA users view the attendance, this date MUST NOT shift backward
 * across midnight to the previous calendar day. It always renders the Indian work date.
 */
export const formatRecordDate = (dateValue) => {
  if (!dateValue) return '-';

  if (typeof dateValue === 'string') {
    // If it's "YYYY-MM-DD" or contains date prefix, parse parts directly to avoid timezone shift
    const datePart = dateValue.split('T')[0];
    const parts = datePart.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      }
    }
  }

  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return typeof dateValue === 'string' ? dateValue : '-';

  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata' // Always render the date in Indian calendar reference
  });
};

/**
 * Formats Check-In or Check-Out time based on the active timezone (IND or USA).
 * - Attendance times were logged in IST (+05:30).
 * - In IND mode: renders "09:30 AM" (or "09:30 AM IST").
 * - In USA mode: converts the IST timestamp to US Eastern time, e.g. "11:00 PM".
 */
export const formatAttendanceTime = (timeValue, baseDate = null, tzKey = 'IND', includeAbbr = false) => {
  if (!timeValue) return '--:--';

  let dateObj = null;

  if (typeof timeValue === 'string') {
    const trimmed = timeValue.trim();

    // If it's a time-only string like "09:30:00" or "09:30"
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(trimmed)) {
      let datePrefix = baseDate;
      if (!datePrefix || typeof datePrefix !== 'string') {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        datePrefix = `${y}-${m}-${d}`;
      } else if (datePrefix.includes('T')) {
        datePrefix = datePrefix.split('T')[0];
      }

      const parts = trimmed.split(':');
      const timeWithSec = parts.length === 2 ? `${trimmed}:00` : trimmed;
      // Stored attendance times are natively in IST (+05:30)
      const combined = `${datePrefix}T${timeWithSec}+05:30`;
      dateObj = new Date(combined);
    } else {
      // Full ISO string
      let str = trimmed;
      if (str.includes('T') && !str.endsWith('Z') && !str.includes('+') && !str.includes('-')) {
        str += 'Z';
      }
      dateObj = new Date(str);
    }
  } else if (timeValue instanceof Date) {
    dateObj = timeValue;
  }

  if (!dateObj || isNaN(dateObj.getTime())) {
    return typeof timeValue === 'string' ? timeValue : '--:--';
  }

  const iana = resolveIana(tzKey);
  const timeStr = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: iana
  });

  return includeAbbr ? `${timeStr} ${resolveAbbr(tzKey)}` : timeStr;
};

/**
 * Returns the current time formatted for the live digital clock.
 */
export const getCurrentTimeInZone = (tzKey = 'IND') => {
  const iana = resolveIana(tzKey);
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: iana
  });
};
