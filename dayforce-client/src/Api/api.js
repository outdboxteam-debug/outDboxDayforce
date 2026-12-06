
import { formatAttendanceTime, formatRecordDate } from '../utils/timeZoneUtils';

const apiBaseUrl = import.meta.env.VITE_API_URL || "/api/";
export const API_URL = apiBaseUrl.endsWith("/") ? apiBaseUrl : `${apiBaseUrl}/`;

const getActiveTz = () => {
    try {
        return localStorage.getItem('app_timezone') || 'IND';
    } catch {
        return 'IND';
    }
};

export const MonthDate = (date) => {
    return formatRecordDate(date);
}

export const ConvertDateToIST = (dateString) => {
    if (!dateString) return "";
    let str = dateString;
    // If it's an ISO string without timezone information, assume UTC 'Z'
    if (typeof str === 'string' && str.includes('T') && !str.endsWith('Z') && !str.includes('+')) {
        str += 'Z';
    }
    const date = new Date(str);
    if (isNaN(date.getTime())) return dateString;
    const tz = getActiveTz();
    const timeZone = tz === 'USA' ? 'America/New_York' : 'Asia/Kolkata';
    const abbr = tz === 'USA' ? 'EST' : 'IST';
    return `${date.toLocaleString('en-IN', {
        timeZone,
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    })} ${abbr}`;
};

export const formatTime = (time, baseDate = null) => {
    if (!time) return '--:--';
    return formatAttendanceTime(time, baseDate, getActiveTz());
}

export function calculateTimeDifference(startTime, endTime) {
    // Convert time string to Date object (today's date used as reference)
    if (!endTime) return "-----"

    const parseTime = (timeStr) => {
        let [hours, minutes, seconds] = timeStr.split(":").map(Number);

        // This logic seems specific to the user's previous implementation/data quirks. keeping it as is for now unless asked to fix.
        if (hours !== 12) hours += 12;
        if (hours === 12) hours = 0;

        const date = new Date();
        date.setHours(hours, minutes, seconds, 0);
        return date;
    };

    const start = parseTime(startTime);
    const end = parseTime(endTime);

    let diffMs = end - start;

    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    return `${hours} hrs, ${minutes} mins`;
}
