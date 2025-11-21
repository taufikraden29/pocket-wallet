import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * Custom hook for managing budgets
 * @returns {Object} - Budgets state and functions
 */
export const useBudgets = () => {
    const [budgets, setBudgets, removeBudgets] = useLocalStorage('tracker_budgets', {});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Set budget for a category
    const setBudget = useCallback((categoryId, amount) => {
        try {
            setLoading(true);
            const numericAmount = parseFloat(amount) || 0;
            setBudgets(prev => ({
                ...prev,
                [categoryId]: numericAmount
            }));
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to set budget');
            console.error('Error setting budget:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setBudgets]);

    // Get budget for a category
    const getBudget = useCallback((categoryId) => {
        return budgets[categoryId] || 0;
    }, [budgets]);

    // Update budget for a category
    const updateBudget = useCallback((categoryId, amount) => {
        return setBudget(categoryId, amount);
    }, [setBudget]);

    // Remove budget for a category
    const removeBudget = useCallback((categoryId) => {
        try {
            setLoading(true);
            const newBudgets = { ...budgets };
            delete newBudgets[categoryId];
            setBudgets(newBudgets);
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to remove budget');
            console.error('Error removing budget:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [budgets, setBudgets]);

    // Get all budgets
    const getAllBudgets = useCallback(() => {
        return budgets;
    }, [budgets]);

    // Get total budget amount
    const getTotalBudget = useCallback(() => {
        return Object.values(budgets).reduce((total, amount) => {
            return total + (parseFloat(amount) || 0);
        }, 0);
    }, [budgets]);

    // Get budget by categories (filtered by category IDs)
    const getBudgetsByCategories = useCallback((categoryIds) => {
        const result = {};
        categoryIds.forEach(categoryId => {
            result[categoryId] = budgets[categoryId] || 0;
        });
        return result;
    }, [budgets]);

    // Check if category has budget
    const hasBudget = useCallback((categoryId) => {
        return budgets[categoryId] !== undefined && budgets[categoryId] > 0;
    }, [budgets]);

    // Get categories with budgets
    const getCategoriesWithBudgets = useCallback(() => {
        return Object.keys(budgets).filter(categoryId => budgets[categoryId] > 0);
    }, [budgets]);

    // Get budget statistics
    const getBudgetStats = useCallback(() => {
        const budgetValues = Object.values(budgets).map(amount => parseFloat(amount) || 0);
        const totalBudget = budgetValues.reduce((sum, amount) => sum + amount, 0);
        const averageBudget = budgetValues.length > 0 ? totalBudget / budgetValues.length : 0;
        const maxBudget = budgetValues.length > 0 ? Math.max(...budgetValues) : 0;
        const minBudget = budgetValues.length > 0 ? Math.min(...budgetValues) : 0;

        return {
            totalBudget,
            averageBudget,
            maxBudget,
            minBudget,
            budgetCount: budgetValues.length,
            categoriesWithBudgets: Object.keys(budgets).filter(id => budgets[id] > 0).length
        };
    }, [budgets]);

    // Set multiple budgets at once
    const setMultipleBudgets = useCallback((budgetData) => {
        try {
            setLoading(true);
            const newBudgets = { ...budgets };

            Object.entries(budgetData).forEach(([categoryId, amount]) => {
                newBudgets[categoryId] = parseFloat(amount) || 0;
            });

            setBudgets(newBudgets);
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to set multiple budgets');
            console.error('Error setting multiple budgets:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [budgets, setBudgets]);

    // Copy budget from one category to another
    const copyBudget = useCallback((fromCategoryId, toCategoryId) => {
        try {
            setLoading(true);
            const amount = budgets[fromCategoryId] || 0;
            if (amount > 0) {
                setBudgets(prev => ({
                    ...prev,
                    [toCategoryId]: amount
                }));
                setError(null);
                return true;
            }
            return false;
        } catch (err) {
            setError('Failed to copy budget');
            console.error('Error copying budget:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [budgets, setBudgets]);

    // Clear all budgets
    const clearBudgets = useCallback(() => {
        try {
            setLoading(true);
            removeBudgets();
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to clear budgets');
            console.error('Error clearing budgets:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [removeBudgets]);

    // Get budget utilization (percentage used)
    const getBudgetUtilization = useCallback((categoryId, spentAmount) => {
        const budget = getBudget(categoryId);
        if (budget === 0) return 0;

        const spent = parseFloat(spentAmount) || 0;
        return Math.min((spent / budget) * 100, 100);
    }, [getBudget]);

    // Get budget status (under, over, or at budget)
    const getBudgetStatus = useCallback((categoryId, spentAmount) => {
        const budget = getBudget(categoryId);
        const spent = parseFloat(spentAmount) || 0;

        if (budget === 0) return 'no-budget';
        if (spent < budget * 0.8) return 'under-budget';
        if (spent < budget) return 'near-budget';
        return 'over-budget';
    }, [getBudget]);

    // Get remaining budget amount
    const getRemainingBudget = useCallback((categoryId, spentAmount) => {
        const budget = getBudget(categoryId);
        const spent = parseFloat(spentAmount) || 0;
        return Math.max(budget - spent, 0);
    }, [getBudget]);

    // Get budget alerts (categories near or over budget)
    const getBudgetAlerts = useCallback((spendingData) => {
        const alerts = [];

        Object.entries(budgets).forEach(([categoryId, budget]) => {
            if (budget > 0) {
                const spent = parseFloat(spendingData[categoryId]) || 0;
                const utilization = (spent / budget) * 100;

                if (utilization >= 100) {
                    alerts.push({
                        categoryId,
                        type: 'over-budget',
                        message: `Over budget by ${formatCurrency(spent - budget)}`,
                        severity: 'high'
                    });
                } else if (utilization >= 80) {
                    alerts.push({
                        categoryId,
                        type: 'near-budget',
                        message: `${Math.round(utilization)}% of budget used`,
                        severity: 'medium'
                    });
                }
            }
        });

        return alerts;
    }, [budgets]);

    // Helper function to format currency (can be replaced with actual currency formatter)
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Export budgets data
    const exportBudgets = useCallback(() => {
        try {
            const data = {
                budgets,
                exportDate: new Date().toISOString(),
                stats: getBudgetStats()
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `budgets-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            return true;
        } catch (err) {
            setError('Failed to export budgets');
            console.error('Error exporting budgets:', err);
            return false;
        }
    }, [budgets, getBudgetStats]);

    // Import budgets data
    const importBudgets = useCallback((file) => {
        return new Promise((resolve, reject) => {
            try {
                setLoading(true);
                const reader = new FileReader();

                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        if (data.budgets && typeof data.budgets === 'object') {
                            setBudgets(data.budgets);
                            setError(null);
                            resolve(true);
                        } else {
                            throw new Error('Invalid budget data format');
                        }
                    } catch (parseErr) {
                        setError('Failed to parse budget data');
                        reject(parseErr);
                    } finally {
                        setLoading(false);
                    }
                };

                reader.onerror = () => {
                    setError('Failed to read budget file');
                    reject(new Error('File read error'));
                    setLoading(false);
                };

                reader.readAsText(file);
            } catch (err) {
                setError('Failed to import budgets');
                reject(err);
                setLoading(false);
            }
        });
    }, [setBudgets]);

    return {
        budgets,
        loading,
        error,
        setBudget,
        getBudget,
        updateBudget,
        removeBudget,
        getAllBudgets,
        getTotalBudget,
        getBudgetsByCategories,
        hasBudget,
        getCategoriesWithBudgets,
        getBudgetStats,
        setMultipleBudgets,
        copyBudget,
        clearBudgets,
        getBudgetUtilization,
        getBudgetStatus,
        getRemainingBudget,
        getBudgetAlerts,
        exportBudgets,
        importBudgets
    };
};

export default useBudgets;
