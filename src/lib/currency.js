/**
 * Utility functions for currency formatting
 */

/**
 * Format number to Indonesian Rupiah format
 * @param {number|string} amount - The amount to format
 * @returns {string} Formatted amount in Rupiah
 */
export const formatRupiah = (amount) => {
    if (!amount && amount !== 0) return '';

    // Convert to number if it's a string
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    // Check if the number is valid
    if (isNaN(numAmount)) return '';

    // Format as Rupiah
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(numAmount);
};

/**
 * Parse Rupiah formatted string back to number
 * @param {string} formattedAmount - The formatted Rupiah string
 * @returns {number} Parsed number
 */
export const parseRupiah = (formattedAmount) => {
    if (!formattedAmount) return 0;

    // Remove currency symbol and dots, then parse as number
    const cleaned = formattedAmount.replace(/[^\d]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
};

/**
 * Format input value while typing (for real-time formatting)
 * @param {string} value - Current input value
 * @returns {string} Formatted value for display
 */
export const formatRupiahInput = (value) => {
    if (!value) return '';

    // Remove all non-digit characters
    const cleaned = value.replace(/[^\d]/g, '');

    if (!cleaned) return '';

    // Format as Rupiah without currency symbol for input
    return parseInt(cleaned, 10).toLocaleString('id-ID');
};

/**
 * Get the numeric value from formatted input
 * @param {string|number} formattedValue - The formatted input value
 * @returns {number} Numeric value
 */
export const getInputValue = (formattedValue) => {
    if (!formattedValue && formattedValue !== 0) return 0;

    // If it's already a number, return it
    if (typeof formattedValue === 'number') return formattedValue;

    // Convert to string if it's not already
    const stringValue = String(formattedValue);

    // Remove all non-digit characters
    const cleaned = stringValue.replace(/[^\d]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
};
