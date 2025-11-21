/**
 * Export utility functions for financial tracker
 */

/**
 * Export data to CSV format
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the file to download
 * @param {Object} options - Export options
 */
export const exportToCSV = (data, filename, options = {}) => {
    if (!Array.isArray(data) || data.length === 0) {
        console.error('No data to export');
        return;
    }

    const {
        headers = Object.keys(data[0]),
        delimiter = ',',
        includeBOM = true,
        dateFormat = 'YYYY-MM-DD'
    } = options;

    // Create CSV content
    let csvContent = '';

    // Add BOM for UTF-8 encoding if requested
    if (includeBOM) {
        csvContent += '\uFEFF';
    }

    // Add headers
    csvContent += headers.join(delimiter) + '\n';

    // Add data rows
    data.forEach(row => {
        const values = headers.map(header => {
            let value = row[header];

            // Handle different data types
            if (value === null || value === undefined) {
                return '';
            }

            if (value instanceof Date) {
                return formatDateForCSV(value, dateFormat);
            }

            if (typeof value === 'object') {
                value = JSON.stringify(value);
            }

            // Escape quotes and wrap in quotes if contains delimiter or quotes
            const stringValue = String(value);
            if (stringValue.includes(delimiter) || stringValue.includes('"') || stringValue.includes('\n')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
            }

            return stringValue;
        });

        csvContent += values.join(delimiter) + '\n';
    });

    // Create and trigger download
    downloadFile(csvContent, filename, 'text/csv;charset=utf-8;');
};

/**
 * Export data to JSON format
 * @param {Object|Array} data - Data to export
 * @param {string} filename - Name of the file to download
 * @param {Object} options - Export options
 */
export const exportToJSON = (data, filename, options = {}) => {
    const {
        prettyPrint = true,
        includeMetadata = true,
        customMetadata = {}
    } = options;

    let exportData = data;

    // Add metadata if requested
    if (includeMetadata) {
        const metadata = {
            exportDate: new Date().toISOString(),
            exportType: 'financial-data',
            version: '1.0',
            recordCount: Array.isArray(data) ? data.length : 1,
            ...customMetadata
        };

        exportData = {
            metadata,
            data: data
        };
    }

    const jsonString = prettyPrint
        ? JSON.stringify(exportData, null, 2)
        : JSON.stringify(exportData);

    downloadFile(jsonString, filename, 'application/json;charset=utf-8;');
};

/**
 * Export data to Excel format (using CSV with .xlsx extension)
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the file to download
 * @param {Object} options - Export options
 */
export const exportToExcel = (data, filename, options = {}) => {
    // For now, we'll use CSV format with .xlsx extension
    // In a real application, you might use a library like SheetJS
    const excelFilename = filename.replace(/\.(csv|json)$/i, '.xlsx');
    exportToCSV(data, excelFilename, {
        ...options,
        delimiter: ',',
        includeBOM: true
    });
};

/**
 * Export transactions to specific format
 * @param {Array} transactions - Array of transaction objects
 * @param {string} format - Export format ('csv', 'json', 'excel')
 * @param {string} filename - Name of the file
 */
export const exportTransactions = (transactions, format = 'csv', filename) => {
    if (!transactions || transactions.length === 0) {
        console.error('No transactions to export');
        return;
    }

    // Prepare transaction data for export
    const exportData = transactions.map(transaction => ({
        ID: transaction.id,
        Date: transaction.date,
        Description: transaction.description,
        Type: transaction.type,
        Category: transaction.categoryId,
        Amount: transaction.amount,
        'Created At': transaction.createdAt,
        'Updated At': transaction.updatedAt || ''
    }));

    const baseFilename = filename || `transactions-${new Date().toISOString().split('T')[0]}`;
    const fullFilename = `${baseFilename}.${format}`;

    switch (format.toLowerCase()) {
        case 'csv':
            exportToCSV(exportData, fullFilename, {
                headers: ['ID', 'Date', 'Description', 'Type', 'Category', 'Amount', 'Created At', 'Updated At'],
                dateFormat: 'YYYY-MM-DD'
            });
            break;
        case 'json':
            exportToJSON(exportData, fullFilename, {
                customMetadata: {
                    dataType: 'transactions',
                    dateRange: {
                        start: Math.min(...transactions.map(t => new Date(t.date))),
                        end: Math.max(...transactions.map(t => new Date(t.date)))
                    }
                }
            });
            break;
        case 'excel':
            exportToExcel(exportData, fullFilename);
            break;
        default:
            console.error('Unsupported export format:', format);
    }
};

/**
 * Export categories to specific format
 * @param {Array} categories - Array of category objects
 * @param {string} format - Export format ('csv', 'json')
 * @param {string} filename - Name of the file
 */
export const exportCategories = (categories, format = 'csv', filename) => {
    if (!categories || categories.length === 0) {
        console.error('No categories to export');
        return;
    }

    const exportData = categories.map(category => ({
        ID: category.id,
        Name: category.name,
        Type: category.type,
        Color: category.color,
        Icon: category.icon,
        'Created At': category.createdAt
    }));

    const baseFilename = filename || `categories-${new Date().toISOString().split('T')[0]}`;
    const fullFilename = `${baseFilename}.${format}`;

    switch (format.toLowerCase()) {
        case 'csv':
            exportToCSV(exportData, fullFilename, {
                headers: ['ID', 'Name', 'Type', 'Color', 'Icon', 'Created At']
            });
            break;
        case 'json':
            exportToJSON(exportData, fullFilename, {
                customMetadata: {
                    dataType: 'categories',
                    categoryCount: categories.length
                }
            });
            break;
        default:
            console.error('Unsupported export format:', format);
    }
};

/**
 * Export budgets to specific format
 * @param {Object} budgets - Budget object with category IDs as keys
 * @param {Array} categories - Array of category objects for mapping
 * @param {string} format - Export format ('csv', 'json')
 * @param {string} filename - Name of the file
 */
export const exportBudgets = (budgets, categories, format = 'csv', filename) => {
    if (!budgets || Object.keys(budgets).length === 0) {
        console.error('No budgets to export');
        return;
    }

    const exportData = Object.entries(budgets).map(([categoryId, amount]) => {
        const category = categories.find(c => c.id === categoryId);
        return {
            'Category ID': categoryId,
            'Category Name': category ? category.name : 'Unknown',
            'Category Type': category ? category.type : 'Unknown',
            Budget: amount
        };
    });

    const baseFilename = filename || `budgets-${new Date().toISOString().split('T')[0]}`;
    const fullFilename = `${baseFilename}.${format}`;

    switch (format.toLowerCase()) {
        case 'csv':
            exportToCSV(exportData, fullFilename, {
                headers: ['Category ID', 'Category Name', 'Category Type', 'Budget']
            });
            break;
        case 'json':
            exportToJSON(exportData, fullFilename, {
                customMetadata: {
                    dataType: 'budgets',
                    budgetCount: Object.keys(budgets).length
                }
            });
            break;
        default:
            console.error('Unsupported export format:', format);
    }
};

/**
 * Export financial report
 * @param {Object} analyticsData - Analytics data object
 * @param {string} filename - Name of the file
 */
export const exportFinancialReport = (analyticsData, filename) => {
    if (!analyticsData) {
        console.error('No analytics data to export');
        return;
    }

    const reportData = {
        period: {
            year: analyticsData.currentYear,
            month: analyticsData.currentMonth
        },
        monthlySummary: analyticsData.monthlyAnalytics,
        yearlySummary: analyticsData.yearlyAnalytics,
        categoryAnalysis: analyticsData.categoryAnalytics,
        financialHealth: analyticsData.financialHealthScore,
        budgetAlerts: analyticsData.budgetAlerts,
        generatedAt: new Date().toISOString()
    };

    const baseFilename = filename || `financial-report-${new Date().toISOString().split('T')[0]}`;
    exportToJSON(reportData, `${baseFilename}.json`, {
        prettyPrint: true,
        customMetadata: {
            reportType: 'comprehensive-financial-report',
            generatedBy: 'financial-tracker-app'
        }
    });
};

/**
 * Generate and download PDF report (simplified version)
 * @param {Object} data - Report data
 * @param {string} filename - Name of the file
 */
export const exportToPDF = (data, filename) => {
    // This is a simplified version that creates an HTML document
    // In a real application, you might use a library like jsPDF or Puppeteer

    const htmlContent = generateReportHTML(data);
    const baseFilename = filename || `report-${new Date().toISOString().split('T')[0]}`;

    // Create blob and download
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${baseFilename}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/**
 * Import data from file
 * @param {File} file - File to import
 * @returns {Promise} Promise that resolves with imported data
 */
export const importFromFile = (file) => {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject(new Error('No file provided'));
            return;
        }

        const fileExtension = file.name.split('.').pop().toLowerCase();
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                let data;
                const content = e.target.result;

                switch (fileExtension) {
                    case 'json':
                        data = JSON.parse(content);
                        break;
                    case 'csv':
                        data = parseCSV(content);
                        break;
                    default:
                        reject(new Error(`Unsupported file format: ${fileExtension}`));
                        return;
                }

                resolve({
                    data,
                    filename: file.name,
                    fileType: fileExtension,
                    fileSize: file.size,
                    lastModified: new Date(file.lastModified)
                });
            } catch (error) {
                reject(new Error(`Failed to parse file: ${error.message}`));
            }
        };

        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };

        // Read file based on type
        if (fileExtension === 'json') {
            reader.readAsText(file);
        } else if (fileExtension === 'csv') {
            reader.readAsText(file);
        } else {
            reject(new Error(`Unsupported file format: ${fileExtension}`));
        }
    });
};

/**
 * Parse CSV content to array of objects
 * @param {string} csvContent - CSV string content
 * @returns {Array} Array of parsed objects
 */
const parseCSV = (csvContent) => {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(header => header.trim().replace(/^"|"$/g, ''));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(value => {
            const trimmed = value.trim();
            if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
                return trimmed.slice(1, -1).replace(/""/g, '"');
            }
            return trimmed;
        });

        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index] || '';
        });

        data.push(row);
    }

    return data;
};

/**
 * Format date for CSV export
 * @param {Date} date - Date object
 * @param {string} format - Date format string
 * @returns {string} Formatted date string
 */
const formatDateForCSV = (date, format) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    switch (format) {
        case 'DD/MM/YYYY':
            return `${day}/${month}/${year}`;
        case 'MM/DD/YYYY':
            return `${month}/${day}/${year}`;
        case 'YYYY-MM-DD':
        default:
            return `${year}-${month}-${day}`;
    }
};

/**
 * Generate HTML report content
 * @param {Object} data - Report data
 * @returns {string} HTML content
 */
const generateReportHTML = (data) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Financial Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .section { margin-bottom: 25px; }
        .metric { display: inline-block; margin: 10px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
        .positive { color: green; }
        .negative { color: red; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Financial Report</h1>
        <p>Generated on ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="section">
        <h2>Monthly Summary</h2>
        <div class="metric">
            <strong>Income:</strong> ${data.monthlyAnalytics?.formattedIncome || 'N/A'}
        </div>
        <div class="metric">
            <strong>Expenses:</strong> ${data.monthlyAnalytics?.formattedExpense || 'N/A'}
        </div>
        <div class="metric ${data.monthlyAnalytics?.balance >= 0 ? 'positive' : 'negative'}">
            <strong>Balance:</strong> ${data.monthlyAnalytics?.formattedBalance || 'N/A'}
        </div>
    </div>
    
    <div class="section">
        <h2>Financial Health Score</h2>
        <div class="metric">
            <strong>Score:</strong> ${data.financialHealthScore?.score || 'N/A'}/100
        </div>
        <div class="metric">
            <strong>Rating:</strong> ${data.financialHealthScore?.rating || 'N/A'}
        </div>
    </div>
    
    <div class="footer">
        <p>Generated by Financial Tracker App</p>
    </div>
</body>
</html>
    `.trim();
};

/**
 * Download file helper function
 * @param {string} content - File content
 * @param {string} filename - Name of the file
 * @param {string} mimeType - MIME type of the file
 */
const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export default {
    exportToCSV,
    exportToJSON,
    exportToExcel,
    exportTransactions,
    exportCategories,
    exportBudgets,
    exportFinancialReport,
    exportToPDF,
    importFromFile
};
