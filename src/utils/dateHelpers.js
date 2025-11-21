/**
 * Date utility functions for the financial tracker
 */

/**
 * Format date to Indonesian locale format
 * @param {Date|string} date - Date to format
 * @param {Object} options - Formatting options
 * @returns {string} Formatted date string
 */
export const formatDate = (date, options = {}) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    const defaultOptions = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Jakarta'
    };

    const mergedOptions = { ...defaultOptions, ...options };

    return dateObj.toLocaleDateString('id-ID', mergedOptions);
};

/**
 * Format date to short format (DD/MM/YYYY)
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatShortDate = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    return dateObj.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

/**
 * Format date to time format (HH:MM)
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted time string
 */
export const formatTime = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    return dateObj.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
};

/**
 * Format date to datetime format (DD/MM/YYYY HH:MM)
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted datetime string
 */
export const formatDateTime = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    return `${formatShortDate(dateObj)} ${formatTime(dateObj)}`;
};

/**
 * Get month name in Indonesian
 * @param {number} month - Month number (0-11)
 * @returns {string} Month name
 */
export const getMonthName = (month) => {
    const monthNames = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    return monthNames[month] || '';
};

/**
 * Get short month name in Indonesian
 * @param {number} month - Month number (0-11)
 * @returns {string} Short month name
 */
export const getShortMonthName = (month) => {
    const shortMonthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];

    return shortMonthNames[month] || '';
};

/**
 * Get day name in Indonesian
 * @param {number} day - Day number (0-6, where 0 is Sunday)
 * @returns {string} Day name
 */
export const getDayName = (day) => {
    const dayNames = [
        'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'
    ];

    return dayNames[day] || '';
};

/**
 * Get start of day
 * @param {Date|string} date - Date
 * @returns {Date} Start of day
 */
export const startOfDay = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj);
    result.setHours(0, 0, 0, 0);
    return result;
};

/**
 * Get end of day
 * @param {Date|string} date - Date
 * @returns {Date} End of day
 */
export const endOfDay = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj);
    result.setHours(23, 59, 59, 999);
    return result;
};

/**
 * Get start of month
 * @param {Date|string} date - Date
 * @returns {Date} Start of month
 */
export const startOfMonth = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj.getFullYear(), dateObj.getMonth(), 1);
    result.setHours(0, 0, 0, 0);
    return result;
};

/**
 * Get end of month
 * @param {Date|string} date - Date
 * @returns {Date} End of month
 */
export const endOfMonth = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0);
    result.setHours(23, 59, 59, 999);
    return result;
};

/**
 * Get start of year
 * @param {Date|string} date - Date
 * @returns {Date} Start of year
 */
export const startOfYear = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj.getFullYear(), 0, 1);
    result.setHours(0, 0, 0, 0);
    return result;
};

/**
 * Get end of year
 * @param {Date|string} date - Date
 * @returns {Date} End of year
 */
export const endOfYear = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj.getFullYear(), 11, 31);
    result.setHours(23, 59, 59, 999);
    return result;
};

/**
 * Add days to date
 * @param {Date|string} date - Date
 * @param {number} days - Number of days to add
 * @returns {Date} New date
 */
export const addDays = (date, days) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj);
    result.setDate(result.getDate() + days);
    return result;
};

/**
 * Subtract days from date
 * @param {Date|string} date - Date
 * @param {number} days - Number of days to subtract
 * @returns {Date} New date
 */
export const subtractDays = (date, days) => {
    return addDays(date, -days);
};

/**
 * Add months to date
 * @param {Date|string} date - Date
 * @param {number} months - Number of months to add
 * @returns {Date} New date
 */
export const addMonths = (date, months) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj);
    result.setMonth(result.getMonth() + months);
    return result;
};

/**
 * Subtract months from date
 * @param {Date|string} date - Date
 * @param {number} months - Number of months to subtract
 * @returns {Date} New date
 */
export const subtractMonths = (date, months) => {
    return addMonths(date, -months);
};

/**
 * Add years to date
 * @param {Date|string} date - Date
 * @param {number} years - Number of years to add
 * @returns {Date} New date
 */
export const addYears = (date, years) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const result = new Date(dateObj);
    result.setFullYear(result.getFullYear() + years);
    return result;
};

/**
 * Subtract years from date
 * @param {Date|string} date - Date
 * @param {number} years - Number of years to subtract
 * @returns {Date} New date
 */
export const subtractYears = (date, years) => {
    return addYears(date, -years);
};

/**
 * Get difference in days between two dates
 * @param {Date|string} date1 - First date
 * @param {Date|string} date2 - Second date
 * @returns {number} Difference in days
 */
export const getDaysDifference = (date1, date2) => {
    const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
    const d2 = typeof date2 === 'string' ? new Date(date2) : date2;

    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Get difference in months between two dates
 * @param {Date|string} date1 - First date
 * @param {Date|string} date2 - Second date
 * @returns {number} Difference in months
 */
export const getMonthsDifference = (date1, date2) => {
    const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
    const d2 = typeof date2 === 'string' ? new Date(date2) : date2;

    return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
};

/**
 * Get difference in years between two dates
 * @param {Date|string} date1 - First date
 * @param {Date|string} date2 - Second date
 * @returns {number} Difference in years
 */
export const getYearsDifference = (date1, date2) => {
    const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
    const d2 = typeof date2 === 'string' ? new Date(date2) : date2;

    return d2.getFullYear() - d1.getFullYear();
};

/**
 * Check if date is today
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is today
 */
export const isToday = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();

    return dateObj.getDate() === today.getDate() &&
        dateObj.getMonth() === today.getMonth() &&
        dateObj.getFullYear() === today.getFullYear();
};

/**
 * Check if date is yesterday
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is yesterday
 */
export const isYesterday = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const yesterday = subtractDays(new Date(), 1);

    return dateObj.getDate() === yesterday.getDate() &&
        dateObj.getMonth() === yesterday.getMonth() &&
        dateObj.getFullYear() === yesterday.getFullYear();
};

/**
 * Check if date is tomorrow
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is tomorrow
 */
export const isTomorrow = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const tomorrow = addDays(new Date(), 1);

    return dateObj.getDate() === tomorrow.getDate() &&
        dateObj.getMonth() === tomorrow.getMonth() &&
        dateObj.getFullYear() === tomorrow.getFullYear();
};

/**
 * Check if date is this week
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is this week
 */
export const isThisWeek = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();

    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);

    return dateObj >= weekStart && dateObj <= weekEnd;
};

/**
 * Get start of week (Monday)
 * @param {Date|string} date - Date
 * @returns {Date} Start of week
 */
export const startOfWeek = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const day = dateObj.getDay();
    const diff = dateObj.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    const result = new Date(dateObj.setDate(diff));
    result.setHours(0, 0, 0, 0);
    return result;
};

/**
 * Get end of week (Sunday)
 * @param {Date|string} date - Date
 * @returns {Date} End of week
 */
export const endOfWeek = (date) => {
    const weekStart = startOfWeek(date);
    return addDays(weekStart, 6);
};

/**
 * Check if date is this month
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is this month
 */
export const isThisMonth = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();

    return dateObj.getMonth() === today.getMonth() &&
        dateObj.getFullYear() === today.getFullYear();
};

/**
 * Check if date is this year
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is this year
 */
export const isThisYear = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();

    return dateObj.getFullYear() === today.getFullYear();
};

/**
 * Get relative time string (e.g., "2 days ago", "in 3 hours")
 * @param {Date|string} date - Date
 * @returns {string} Relative time string
 */
export const getRelativeTimeString = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diff = now - dateObj;

    const rtf = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });

    const seconds = Math.floor(Math.abs(diff) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return rtf.format(-years, 'year');
    if (months > 0) return rtf.format(-months, 'month');
    if (weeks > 0) return rtf.format(-weeks, 'week');
    if (days > 0) return rtf.format(-days, 'day');
    if (hours > 0) return rtf.format(-hours, 'hour');
    if (minutes > 0) return rtf.format(-minutes, 'minute');
    return rtf.format(-seconds, 'second');
};

/**
 * Format date range
 * @param {Date|string} startDate - Start date
 * @param {Date|string} endDate - End date
 * @returns {string} Formatted date range
 */
export const formatDateRange = (startDate, endDate) => {
    const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
    const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

    if (start.getFullYear() !== end.getFullYear()) {
        return `${formatDate(start)} - ${formatDate(end)}`;
    } else if (start.getMonth() !== end.getMonth()) {
        return `${start.getDate()} ${getShortMonthName(start.getMonth())} - ${end.getDate()} ${getShortMonthName(end.getMonth())} ${start.getFullYear()}`;
    } else if (start.getDate() !== end.getDate()) {
        return `${start.getDate()} - ${end.getDate()} ${getShortMonthName(start.getMonth())} ${start.getFullYear()}`;
    } else {
        return formatDate(start);
    }
};

/**
 * Get date array for month
 * @param {number} year - Year
 * @param {number} month - Month (0-11)
 * @returns {Array<Date>} Array of dates in month
 */
export const getMonthDates = (year, month) => {
    const dates = [];
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    for (let i = 1; i <= lastDay.getDate(); i++) {
        dates.push(new Date(year, month, i));
    }

    return dates;
};

/**
 * Get fiscal year (assuming fiscal year starts in April)
 * @param {Date|string} date - Date
 * @returns {number} Fiscal year
 */
export const getFiscalYear = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();

    // If month is April or later, fiscal year is current year
    // Otherwise, fiscal year is previous year
    return month >= 3 ? year : year - 1;
};

/**
 * Get fiscal quarter (assuming fiscal year starts in April)
 * @param {Date|string} date - Date
 * @returns {number} Fiscal quarter (1-4)
 */
export const getFiscalQuarter = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const month = dateObj.getMonth();

    // Adjust month for fiscal year starting in April
    const fiscalMonth = (month - 3 + 12) % 12;
    return Math.floor(fiscalMonth / 3) + 1;
};

/**
 * Check if date is weekend
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is weekend
 */
export const isWeekend = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const day = dateObj.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
};

/**
 * Get working days between two dates (excluding weekends)
 * @param {Date|string} startDate - Start date
 * @param {Date|string} endDate - End date
 * @returns {number} Number of working days
 */
export const getWorkingDays = (startDate, endDate) => {
    const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
    const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

    let count = 0;
    const current = new Date(start);

    while (current <= end) {
        if (!isWeekend(current)) {
            count++;
        }
        current.setDate(current.getDate() + 1);
    }

    return count;
};

export default {
    formatDate,
    formatShortDate,
    formatTime,
    formatDateTime,
    getMonthName,
    getShortMonthName,
    getDayName,
    startOfDay,
    endOfDay,
    startOfMonth,
    endOfMonth,
    startOfYear,
    endOfYear,
    addDays,
    subtractDays,
    addMonths,
    subtractMonths,
    addYears,
    subtractYears,
    getDaysDifference,
    getMonthsDifference,
    getYearsDifference,
    isToday,
    isYesterday,
    isTomorrow,
    isThisWeek,
    startOfWeek,
    endOfWeek,
    isThisMonth,
    isThisYear,
    getRelativeTimeString,
    formatDateRange,
    getMonthDates,
    getFiscalYear,
    getFiscalQuarter,
    isWeekend,
    getWorkingDays
};
