/**
 * Validation utility functions for financial tracker
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if email is valid
 */
export const isValidEmail = (email) => {
    if (!email || typeof email !== 'string') return false;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validatePassword = (password) => {
    if (!password || typeof password !== 'string') {
        return {
            isValid: false,
            message: 'Password is required',
            strength: 0,
            requirements: {
                length: false,
                uppercase: false,
                lowercase: false,
                number: false,
                special: false
            }
        };
    }

    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    const metRequirements = Object.values(requirements).filter(Boolean).length;
    const strength = metRequirements / Object.keys(requirements).length;

    let message = '';
    if (strength === 1) {
        message = 'Password is strong';
    } else if (strength >= 0.8) {
        message = 'Password is good';
    } else if (strength >= 0.6) {
        message = 'Password is fair';
    } else if (strength >= 0.4) {
        message = 'Password is weak';
    } else {
        message = 'Password is very weak';
    }

    return {
        isValid: requirements.length && metRequirements >= 3,
        message,
        strength,
        requirements
    };
};

/**
 * Validate username
 * @param {string} username - Username to validate
 * @returns {Object} Validation result
 */
export const validateUsername = (username) => {
    if (!username || typeof username !== 'string') {
        return {
            isValid: false,
            message: 'Username is required'
        };
    }

    const trimmed = username.trim();

    if (trimmed.length < 3) {
        return {
            isValid: false,
            message: 'Username must be at least 3 characters long'
        };
    }

    if (trimmed.length > 20) {
        return {
            isValid: false,
            message: 'Username must be no more than 20 characters long'
        };
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
        return {
            isValid: false,
            message: 'Username can only contain letters, numbers, and underscores'
        };
    }

    if (/^[0-9]/.test(trimmed)) {
        return {
            isValid: false,
            message: 'Username cannot start with a number'
        };
    }

    return {
        isValid: true,
        message: 'Username is valid'
    };
};

/**
 * Validate amount (positive number)
 * @param {string|number} amount - Amount to validate
 * @returns {Object} Validation result
 */
export const validateAmount = (amount) => {
    if (amount === null || amount === undefined || amount === '') {
        return {
            isValid: false,
            message: 'Amount is required',
            numericValue: 0
        };
    }

    // Convert to string if it's a number
    const amountStr = typeof amount === 'number' ? amount.toString() : amount;
    const trimmed = amountStr.trim();

    // Remove currency formatting if present
    const cleanAmount = trimmed.replace(/[^\d.-]/g, '');

    // Check if it's a valid number
    if (!/^-?\d*\.?\d+$/.test(cleanAmount)) {
        return {
            isValid: false,
            message: 'Amount must be a valid number',
            numericValue: 0
        };
    }

    const numericValue = parseFloat(cleanAmount);

    if (isNaN(numericValue)) {
        return {
            isValid: false,
            message: 'Amount must be a valid number',
            numericValue: 0
        };
    }

    if (numericValue <= 0) {
        return {
            isValid: false,
            message: 'Amount must be greater than 0',
            numericValue
        };
    }

    // Check for reasonable maximum (e.g., 1 trillion)
    if (numericValue > 1000000000000) {
        return {
            isValid: false,
            message: 'Amount is too large',
            numericValue
        };
    }

    return {
        isValid: true,
        message: 'Amount is valid',
        numericValue
    };
};

/**
 * Validate date
 * @param {string|Date} date - Date to validate
 * @returns {Object} Validation result
 */
export const validateDate = (date) => {
    if (!date) {
        return {
            isValid: false,
            message: 'Date is required',
            dateObject: null
        };
    }

    let dateObject;

    if (typeof date === 'string') {
        // Try to parse the date
        dateObject = new Date(date);
        if (isNaN(dateObject.getTime())) {
            return {
                isValid: false,
                message: 'Invalid date format',
                dateObject: null
            };
        }
    } else if (date instanceof Date) {
        dateObject = date;
        if (isNaN(dateObject.getTime())) {
            return {
                isValid: false,
                message: 'Invalid date',
                dateObject: null
            };
        }
    } else {
        return {
            isValid: false,
            message: 'Invalid date type',
            dateObject: null
        };
    }

    // Check if date is not in the future (for most financial transactions)
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (dateObject > today) {
        return {
            isValid: false,
            message: 'Date cannot be in the future',
            dateObject
        };
    }

    // Check if date is not too far in the past (e.g., more than 10 years)
    const tenYearsAgo = new Date(today.getFullYear() - 10, today.getMonth(), today.getDate());
    if (dateObject < tenYearsAgo) {
        return {
            isValid: false,
            message: 'Date cannot be more than 10 years in the past',
            dateObject
        };
    }

    return {
        isValid: true,
        message: 'Date is valid',
        dateObject
    };
};

/**
 * Validate category name
 * @param {string} name - Category name to validate
 * @returns {Object} Validation result
 */
export const validateCategoryName = (name) => {
    if (!name || typeof name !== 'string') {
        return {
            isValid: false,
            message: 'Category name is required'
        };
    }

    const trimmed = name.trim();

    if (trimmed.length < 2) {
        return {
            isValid: false,
            message: 'Category name must be at least 2 characters long'
        };
    }

    if (trimmed.length > 30) {
        return {
            isValid: false,
            message: 'Category name must be no more than 30 characters long'
        };
    }

    if (!/^[a-zA-Z0-9\s&\-]+$/.test(trimmed)) {
        return {
            isValid: false,
            message: 'Category name can only contain letters, numbers, spaces, hyphens, and ampersands'
        };
    }

    if (/^\s+$/.test(trimmed)) {
        return {
            isValid: false,
            message: 'Category name cannot be only spaces'
        };
    }

    return {
        isValid: true,
        message: 'Category name is valid'
    };
};

/**
 * Validate transaction description
 * @param {string} description - Description to validate
 * @returns {Object} Validation result
 */
export const validateDescription = (description) => {
    if (!description || typeof description !== 'string') {
        return {
            isValid: false,
            message: 'Description is required'
        };
    }

    const trimmed = description.trim();

    if (trimmed.length < 3) {
        return {
            isValid: false,
            message: 'Description must be at least 3 characters long'
        };
    }

    if (trimmed.length > 200) {
        return {
            isValid: false,
            message: 'Description must be no more than 200 characters long'
        };
    }

    if (/^\s+$/.test(trimmed)) {
        return {
            isValid: false,
            message: 'Description cannot be only spaces'
        };
    }

    return {
        isValid: true,
        message: 'Description is valid'
    };
};

/**
 * Validate color hex code
 * @param {string} color - Color hex code to validate
 * @returns {Object} Validation result
 */
export const validateColor = (color) => {
    if (!color || typeof color !== 'string') {
        return {
            isValid: false,
            message: 'Color is required'
        };
    }

    const trimmed = color.trim();
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

    if (!hexRegex.test(trimmed)) {
        return {
            isValid: false,
            message: 'Color must be a valid hex code (e.g., #FF5733 or #F53)'
        };
    }

    return {
        isValid: true,
        message: 'Color is valid'
    };
};

/**
 * Validate budget amount
 * @param {string|number} amount - Budget amount to validate
 * @returns {Object} Validation result
 */
export const validateBudgetAmount = (amount) => {
    const amountValidation = validateAmount(amount);

    if (!amountValidation.isValid) {
        return amountValidation;
    }

    // Additional budget-specific validation
    if (amountValidation.numericValue > 1000000000) { // 1 billion
        return {
            isValid: false,
            message: 'Budget amount is too large',
            numericValue: amountValidation.numericValue
        };
    }

    return {
        isValid: true,
        message: 'Budget amount is valid',
        numericValue: amountValidation.numericValue
    };
};

/**
 * Validate form fields
 * @param {Object} fields - Object containing field names and values
 * @param {Object} rules - Object containing validation rules for each field
 * @returns {Object} Validation result with errors and isValid
 */
export const validateForm = (fields, rules) => {
    const errors = {};
    let isValid = true;

    Object.keys(rules).forEach(fieldName => {
        const fieldValue = fields[fieldName];
        const fieldRules = rules[fieldName];

        // Check if field is required
        if (fieldRules.required && (!fieldValue || fieldValue.trim() === '')) {
            errors[fieldName] = `${fieldName} is required`;
            isValid = false;
            return;
        }

        // Skip other validations if field is empty and not required
        if (!fieldValue || fieldValue.trim() === '') {
            return;
        }

        // Apply specific validation rules
        switch (fieldRules.type) {
            case 'email':
                if (!isValidEmail(fieldValue)) {
                    errors[fieldName] = 'Please enter a valid email address';
                    isValid = false;
                }
                break;

            case 'password':
                const passwordValidation = validatePassword(fieldValue);
                if (!passwordValidation.isValid) {
                    errors[fieldName] = passwordValidation.message;
                    isValid = false;
                }
                break;

            case 'username':
                const usernameValidation = validateUsername(fieldValue);
                if (!usernameValidation.isValid) {
                    errors[fieldName] = usernameValidation.message;
                    isValid = false;
                }
                break;

            case 'amount':
                const amountValidation = validateAmount(fieldValue);
                if (!amountValidation.isValid) {
                    errors[fieldName] = amountValidation.message;
                    isValid = false;
                }
                break;

            case 'date':
                const dateValidation = validateDate(fieldValue);
                if (!dateValidation.isValid) {
                    errors[fieldName] = dateValidation.message;
                    isValid = false;
                }
                break;

            case 'categoryName':
                const categoryNameValidation = validateCategoryName(fieldValue);
                if (!categoryNameValidation.isValid) {
                    errors[fieldName] = categoryNameValidation.message;
                    isValid = false;
                }
                break;

            case 'description':
                const descriptionValidation = validateDescription(fieldValue);
                if (!descriptionValidation.isValid) {
                    errors[fieldName] = descriptionValidation.message;
                    isValid = false;
                }
                break;

            case 'color':
                const colorValidation = validateColor(fieldValue);
                if (!colorValidation.isValid) {
                    errors[fieldName] = colorValidation.message;
                    isValid = false;
                }
                break;

            case 'budget':
                const budgetValidation = validateBudgetAmount(fieldValue);
                if (!budgetValidation.isValid) {
                    errors[fieldName] = budgetValidation.message;
                    isValid = false;
                }
                break;

            case 'custom':
                if (fieldRules.validator && typeof fieldRules.validator === 'function') {
                    const customValidation = fieldRules.validator(fieldValue);
                    if (!customValidation.isValid) {
                        errors[fieldName] = customValidation.message || `${fieldName} is invalid`;
                        isValid = false;
                    }
                }
                break;
        }

        // Check minimum length
        if (fieldRules.minLength && fieldValue.length < fieldRules.minLength) {
            errors[fieldName] = `${fieldName} must be at least ${fieldRules.minLength} characters long`;
            isValid = false;
        }

        // Check maximum length
        if (fieldRules.maxLength && fieldValue.length > fieldRules.maxLength) {
            errors[fieldName] = `${fieldName} must be no more than ${fieldRules.maxLength} characters long`;
            isValid = false;
        }

        // Check pattern
        if (fieldRules.pattern && !fieldRules.pattern.test(fieldValue)) {
            errors[fieldName] = fieldRules.patternMessage || `${fieldName} format is invalid`;
            isValid = false;
        }
    });

    return {
        isValid,
        errors
    };
};

/**
 * Sanitize input string
 * @param {string} input - String to sanitize
 * @returns {string} Sanitized string
 */
export const sanitizeInput = (input) => {
    if (!input || typeof input !== 'string') return '';

    return input
        .trim()
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+\s*=/gi, ''); // Remove event handlers
};

/**
 * Validate file upload
 * @param {File} file - File to validate
 * @param {Object} options - Validation options
 * @returns {Object} Validation result
 */
export const validateFile = (file, options = {}) => {
    if (!file) {
        return {
            isValid: false,
            message: 'No file selected'
        };
    }

    const {
        allowedTypes = [],
        maxSize = 5 * 1024 * 1024, // 5MB default
        allowedExtensions = []
    } = options;

    // Check file size
    if (file.size > maxSize) {
        return {
            isValid: false,
            message: `File size must be less than ${formatFileSize(maxSize)}`
        };
    }

    // Check file type
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        return {
            isValid: false,
            message: `File type ${file.type} is not allowed`
        };
    }

    // Check file extension
    if (allowedExtensions.length > 0) {
        const fileExtension = file.name.split('.').pop().toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
            return {
                isValid: false,
                message: `File extension .${fileExtension} is not allowed`
            };
        }
    }

    return {
        isValid: true,
        message: 'File is valid'
    };
};

/**
 * Format file size to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate phone number (Indonesian format)
 * @param {string} phone - Phone number to validate
 * @returns {Object} Validation result
 */
export const validatePhone = (phone) => {
    if (!phone || typeof phone !== 'string') {
        return {
            isValid: false,
            message: 'Phone number is required'
        };
    }

    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    const phoneRegex = /^(\+62|62)?[0-9]{9,13}$/;

    if (!phoneRegex.test(cleaned)) {
        return {
            isValid: false,
            message: 'Please enter a valid Indonesian phone number'
        };
    }

    return {
        isValid: true,
        message: 'Phone number is valid'
    };
};

/**
 * Validate URL
 * @param {string} url - URL to validate
 * @returns {Object} Validation result
 */
export const validateURL = (url) => {
    if (!url || typeof url !== 'string') {
        return {
            isValid: false,
            message: 'URL is required'
        };
    }

    try {
        new URL(url);
        return {
            isValid: true,
            message: 'URL is valid'
        };
    } catch {
        return {
            isValid: false,
            message: 'Please enter a valid URL'
        };
    }
};

export default {
    isValidEmail,
    validatePassword,
    validateUsername,
    validateAmount,
    validateDate,
    validateCategoryName,
    validateDescription,
    validateColor,
    validateBudgetAmount,
    validateForm,
    sanitizeInput,
    validateFile,
    validatePhone,
    validateURL
};
