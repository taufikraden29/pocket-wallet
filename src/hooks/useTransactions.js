import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * Custom hook for managing transactions
 * @returns {Object} - Transactions state and functions
 */
export const useTransactions = () => {
    const [transactions, setTransactions, removeTransactions] = useLocalStorage('tracker_transactions', []);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Add a new transaction
    const addTransaction = useCallback((transaction) => {
        try {
            setLoading(true);
            const newTransaction = {
                ...transaction,
                id: Date.now().toString(),
                createdAt: new Date().toISOString()
            };
            setTransactions(prev => [newTransaction, ...prev]);
            setError(null);
            return newTransaction;
        } catch (err) {
            setError('Failed to add transaction');
            console.error('Error adding transaction:', err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [setTransactions]);

    // Update an existing transaction
    const updateTransaction = useCallback((id, updates) => {
        try {
            setLoading(true);
            setTransactions(prev =>
                prev.map(transaction =>
                    transaction.id === id
                        ? { ...transaction, ...updates, updatedAt: new Date().toISOString() }
                        : transaction
                )
            );
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to update transaction');
            console.error('Error updating transaction:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setTransactions]);

    // Delete a transaction
    const deleteTransaction = useCallback((id) => {
        try {
            setLoading(true);
            setTransactions(prev => prev.filter(transaction => transaction.id !== id));
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to delete transaction');
            console.error('Error deleting transaction:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setTransactions]);

    // Get transaction by ID
    const getTransaction = useCallback((id) => {
        return transactions.find(transaction => transaction.id === id) || null;
    }, [transactions]);

    // Get transactions by type (income/expense)
    const getTransactionsByType = useCallback((type) => {
        return transactions.filter(transaction => transaction.type === type);
    }, [transactions]);

    // Get transactions by category
    const getTransactionsByCategory = useCallback((categoryId) => {
        return transactions.filter(transaction => transaction.categoryId === categoryId);
    }, [transactions]);

    // Get transactions by date range
    const getTransactionsByDateRange = useCallback((startDate, endDate) => {
        const start = new Date(startDate);
        const end = new Date(endDate);

        return transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate >= start && transactionDate <= end;
        });
    }, [transactions]);

    // Calculate total for a specific type
    const getTotalByType = useCallback((type) => {
        return transactions
            .filter(transaction => transaction.type === type)
            .reduce((total, transaction) => {
                const amount = parseFloat(transaction.amount) || 0;
                return total + amount;
            }, 0);
    }, [transactions]);

    // Calculate total for a specific category
    const getTotalByCategory = useCallback((categoryId) => {
        return transactions
            .filter(transaction => transaction.categoryId === categoryId)
            .reduce((total, transaction) => {
                const amount = parseFloat(transaction.amount) || 0;
                return total + amount;
            }, 0);
    }, [transactions]);

    // Get monthly totals
    const getMonthlyTotals = useCallback((year, month) => {
        return transactions
            .filter(transaction => {
                const transactionDate = new Date(transaction.date);
                return transactionDate.getFullYear() === year && transactionDate.getMonth() === month;
            })
            .reduce((totals, transaction) => {
                const amount = parseFloat(transaction.amount) || 0;
                if (transaction.type === 'income') {
                    totals.income += amount;
                } else {
                    totals.expense += amount;
                    totals.byCategory[transaction.categoryId] = (totals.byCategory[transaction.categoryId] || 0) + amount;
                }
                return totals;
            }, { income: 0, expense: 0, byCategory: {} });
    }, [transactions]);

    // Get yearly totals
    const getYearlyTotals = useCallback((year) => {
        return transactions
            .filter(transaction => {
                const transactionDate = new Date(transaction.date);
                return transactionDate.getFullYear() === year;
            })
            .reduce((totals, transaction) => {
                const amount = parseFloat(transaction.amount) || 0;
                const month = new Date(transaction.date).getMonth();

                if (transaction.type === 'income') {
                    totals.income += amount;
                    totals.byMonth[month] = totals.byMonth[month] || { income: 0, expense: 0 };
                    totals.byMonth[month].income += amount;
                } else {
                    totals.expense += amount;
                    totals.byMonth[month] = totals.byMonth[month] || { income: 0, expense: 0 };
                    totals.byMonth[month].expense += amount;
                }
                return totals;
            }, { income: 0, expense: 0, byMonth: {} });
    }, [transactions]);

    // Clear all transactions
    const clearTransactions = useCallback(() => {
        try {
            setLoading(true);
            removeTransactions();
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to clear transactions');
            console.error('Error clearing transactions:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [removeTransactions]);

    // Sort transactions
    const sortTransactions = useCallback((sortBy = 'date', order = 'desc') => {
        const sorted = [...transactions].sort((a, b) => {
            let comparison = 0;

            switch (sortBy) {
                case 'date':
                    comparison = new Date(b.date) - new Date(a.date);
                    break;
                case 'amount':
                    comparison = parseFloat(b.amount) - parseFloat(a.amount);
                    break;
                case 'description':
                    comparison = a.description.localeCompare(b.description);
                    break;
                case 'type':
                    comparison = a.type.localeCompare(b.type);
                    break;
                default:
                    comparison = new Date(b.date) - new Date(a.date);
            }

            return order === 'asc' ? -comparison : comparison;
        });

        return sorted;
    }, [transactions]);

    // Search transactions
    const searchTransactions = useCallback((searchTerm) => {
        const term = searchTerm.toLowerCase().trim();
        if (!term) return transactions;

        return transactions.filter(transaction =>
            transaction.description.toLowerCase().includes(term) ||
            transaction.categoryId.toLowerCase().includes(term) ||
            transaction.type.toLowerCase().includes(term)
        );
    }, [transactions]);

    return {
        transactions,
        loading,
        error,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        getTransaction,
        getTransactionsByType,
        getTransactionsByCategory,
        getTransactionsByDateRange,
        getTotalByType,
        getTotalByCategory,
        getMonthlyTotals,
        getYearlyTotals,
        clearTransactions,
        sortTransactions,
        searchTransactions
    };
};

export default useTransactions;
