import { useCallback } from 'react';
import { formatRupiah, formatRupiahInput, getInputValue, parseRupiah } from '../lib/currency';

/**
 * Custom hook for currency operations
 * @returns {Object} - Currency functions and state
 */
export const useCurrency = () => {
    // Format number to Indonesian Rupiah format
    const formatCurrency = useCallback((amount) => {
        return formatRupiah(amount);
    }, []);

    // Format input value while typing (for real-time formatting)
    const formatInput = useCallback((value) => {
        return formatRupiahInput(value);
    }, []);

    // Get the numeric value from formatted input
    const getNumericValue = useCallback((formattedValue) => {
        return getInputValue(formattedValue);
    }, []);

    // Parse Rupiah formatted string back to number
    const parseCurrency = useCallback((formattedAmount) => {
        return parseRupiah(formattedAmount);
    }, []);

    // Handle input change with real-time formatting
    const handleInputChange = useCallback((e, setValue) => {
        const value = e.target.value;
        const formatted = formatInput(value);
        setValue(formatted);
    }, [formatInput]);

    // Handle input blur (ensure proper formatting)
    const handleInputBlur = useCallback((e, setValue) => {
        const value = e.target.value;
        const numericValue = getNumericValue(value);
        const formatted = formatCurrency(numericValue);
        setValue(formatted);
    }, [getNumericValue, formatCurrency]);

    // Handle input focus (remove formatting for editing)
    const handleInputFocus = useCallback((e, setValue) => {
        const value = e.target.value;
        const numericValue = getNumericValue(value);
        setValue(numericValue.toString());
    }, [getNumericValue]);

    // Validate currency input
    const validateCurrencyInput = useCallback((value) => {
        const numericValue = getNumericValue(value);
        return !isNaN(numericValue) && numericValue >= 0;
    }, [getNumericValue]);

    // Calculate percentage change between two values
    const calculatePercentageChange = useCallback((oldValue, newValue) => {
        const oldNum = getNumericValue(oldValue);
        const newNum = getNumericValue(newValue);

        if (oldNum === 0) return 0;
        return ((newNum - oldNum) / oldNum) * 100;
    }, [getNumericValue]);

    // Format percentage with sign
    const formatPercentage = useCallback((value, decimals = 1) => {
        const num = parseFloat(value) || 0;
        const sign = num > 0 ? '+' : num < 0 ? '-' : '';
        return `${sign}${Math.abs(num).toFixed(decimals)}%`;
    }, []);

    // Calculate difference between two values
    const calculateDifference = useCallback((value1, value2) => {
        const num1 = getNumericValue(value1);
        const num2 = getNumericValue(value2);
        return num2 - num1;
    }, [getNumericValue]);

    // Format difference with sign
    const formatDifference = useCallback((value1, value2) => {
        const diff = calculateDifference(value1, value2);
        const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
        return `${sign}${formatCurrency(Math.abs(diff))}`;
    }, [calculateDifference, formatCurrency]);

    // Round to nearest thousand (for simplified display)
    const roundToNearestThousand = useCallback((value) => {
        const num = getNumericValue(value);
        return Math.round(num / 1000) * 1000;
    }, [getNumericValue]);

    // Format as abbreviated currency (e.g., 1.5jt for 1.5 juta)
    const formatAbbreviated = useCallback((value) => {
        const num = getNumericValue(value);

        if (num >= 1000000000) { // Miliar
            return `${(num / 1000000000).toFixed(1)}M`;
        } else if (num >= 1000000) { // Juta
            return `${(num / 1000000).toFixed(1)}jt`;
        } else if (num >= 1000) { // Ribu
            return `${(num / 1000).toFixed(1)}rb`;
        } else {
            return formatCurrency(num);
        }
    }, [getNumericValue, formatCurrency]);

    // Check if value is zero
    const isZero = useCallback((value) => {
        const num = getNumericValue(value);
        return num === 0;
    }, [getNumericValue]);

    // Check if value is positive
    const isPositive = useCallback((value) => {
        const num = getNumericValue(value);
        return num > 0;
    }, [getNumericValue]);

    // Check if value is negative
    const isNegative = useCallback((value) => {
        const num = getNumericValue(value);
        return num < 0;
    }, [getNumericValue]);

    // Compare two currency values
    const compare = useCallback((value1, value2) => {
        const num1 = getNumericValue(value1);
        const num2 = getNumericValue(value2);

        if (num1 > num2) return 1;
        if (num1 < num2) return -1;
        return 0;
    }, [getNumericValue]);

    // Get minimum of multiple currency values
    const getMinimum = useCallback((values) => {
        const numericValues = values.map(getNumericValue);
        return Math.min(...numericValues);
    }, [getNumericValue]);

    // Get maximum of multiple currency values
    const getMaximum = useCallback((values) => {
        const numericValues = values.map(getNumericValue);
        return Math.max(...numericValues);
    }, [getNumericValue]);

    // Get average of multiple currency values
    const getAverage = useCallback((values) => {
        const numericValues = values.map(getNumericValue);
        const sum = numericValues.reduce((acc, val) => acc + val, 0);
        return sum / numericValues.length;
    }, [getNumericValue]);

    // Get sum of multiple currency values
    const getSum = useCallback((values) => {
        const numericValues = values.map(getNumericValue);
        return numericValues.reduce((acc, val) => acc + val, 0);
    }, [getNumericValue]);

    // Format currency with color based on value (positive/negative)
    const formatWithColor = useCallback((value, options = {}) => {
        const num = getNumericValue(value);
        const formatted = formatCurrency(num);

        const {
            positiveColor = 'text-green-600',
            negativeColor = 'text-red-600',
            zeroColor = 'text-gray-600',
            showSign = false
        } = options;

        let colorClass = zeroColor;
        let displayValue = formatted;

        if (num > 0) {
            colorClass = positiveColor;
            if (showSign) displayValue = `+${formatted}`;
        } else if (num < 0) {
            colorClass = negativeColor;
            displayValue = formatted.replace('-', '-'); // Ensure negative sign is shown
        }

        return {
            formatted: displayValue,
            colorClass,
            isPositive: num > 0,
            isNegative: num < 0,
            isZero: num === 0
        };
    }, [getNumericValue, formatCurrency]);

    // Create currency input props for React components
    const createCurrencyInputProps = useCallback((value, setValue, options = {}) => {
        const {
            placeholder = '0',
            className = '',
            disabled = false,
            ...rest
        } = options;

        return {
            type: 'text',
            value,
            onChange: (e) => handleInputChange(e, setValue),
            onFocus: (e) => handleInputFocus(e, setValue),
            onBlur: (e) => handleInputBlur(e, setValue),
            placeholder,
            className: `${className} currency-input`,
            disabled,
            ...rest
        };
    }, [handleInputChange, handleInputFocus, handleInputBlur]);

    // Convert to different currency (simple conversion, in real app would use exchange rates)
    const convertCurrency = useCallback((value, fromCurrency, toCurrency, exchangeRate = 1) => {
        const num = getNumericValue(value);
        const converted = num * exchangeRate;

        return {
            originalValue: num,
            convertedValue: converted,
            fromCurrency,
            toCurrency,
            exchangeRate,
            formattedOriginal: formatCurrency(num),
            formattedConverted: formatCurrency(converted)
        };
    }, [getNumericValue, formatCurrency]);

    // Format currency range (e.g., "Rp 1.000.000 - Rp 5.000.000")
    const formatRange = useCallback((minValue, maxValue) => {
        const min = getNumericValue(minValue);
        const max = getNumericValue(maxValue);

        if (min === max) {
            return formatCurrency(min);
        }

        return `${formatCurrency(min)} - ${formatCurrency(max)}`;
    }, [getNumericValue, formatCurrency]);

    // Get currency symbol based on locale
    const getCurrencySymbol = useCallback((locale = 'id-ID') => {
        try {
            return (0).toLocaleString(locale, {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).replace(/[0-9.,\s]/g, '');
        } catch {
            return 'Rp';
        }
    }, []);

    // Check if string contains currency formatting
    const isFormattedCurrency = useCallback((value) => {
        if (typeof value !== 'string') return false;
        return /Rp\s*\d{1,3}(?:\.\d{3})*(?:,\d+)?/.test(value);
    }, []);

    // Sanitize currency input (remove all non-numeric characters)
    const sanitizeInput = useCallback((value) => {
        if (typeof value !== 'string') return '';
        return value.replace(/[^\d]/g, '');
    }, []);

    return {
        // Basic formatting functions
        formatCurrency,
        formatInput,
        getNumericValue,
        parseCurrency,

        // Input handling functions
        handleInputChange,
        handleInputBlur,
        handleInputFocus,
        validateCurrencyInput,
        createCurrencyInputProps,

        // Calculation functions
        calculatePercentageChange,
        calculateDifference,
        getMinimum,
        getMaximum,
        getAverage,
        getSum,

        // Advanced formatting functions
        formatPercentage,
        formatDifference,
        formatAbbreviated,
        formatRange,
        formatWithColor,
        convertCurrency,

        // Utility functions
        isZero,
        isPositive,
        isNegative,
        compare,
        getCurrencySymbol,
        isFormattedCurrency,
        sanitizeInput,
        roundToNearestThousand
    };
};

export default useCurrency;
