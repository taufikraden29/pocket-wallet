import { useMemo, useCallback } from 'react';
import { useTransactions } from './useTransactions';
import { useBudgets } from './useBudgets';
import { useCategories } from './useCategories';
import { formatRupiah, getInputValue } from '../lib/currency';

/**
 * Custom hook for financial analytics
 * @returns {Object} - Analytics data and functions
 */
export const useAnalytics = () => {
    const { transactions, getMonthlyTotals, getYearlyTotals } = useTransactions();
    const { budgets, getBudgetUtilization, getBudgetStatus, getRemainingBudget } = useBudgets();
    const { categories, getCategoryName, getCategoryColor } = useCategories();

    // Get current date info
    const currentDate = useMemo(() => new Date(), []);
    const currentYear = useMemo(() => currentDate.getFullYear(), [currentDate]);
    const currentMonth = useMemo(() => currentDate.getMonth(), [currentDate]);

    // Monthly analytics
    const monthlyAnalytics = useMemo(() => {
        const totals = getMonthlyTotals(currentYear, currentMonth);
        const balance = totals.income - totals.expense;
        const savingsRate = totals.income > 0 ? (balance / totals.income) * 100 : 0;

        return {
            income: totals.income,
            expense: totals.expense,
            balance,
            savingsRate,
            byCategory: totals.byCategory,
            formattedIncome: formatRupiah(totals.income),
            formattedExpense: formatRupiah(totals.expense),
            formattedBalance: formatRupiah(balance),
            savingsRateText: `${savingsRate.toFixed(1)}%`
        };
    }, [getMonthlyTotals, currentYear, currentMonth]);

    // Yearly analytics
    const yearlyAnalytics = useMemo(() => {
        const totals = getYearlyTotals(currentYear);
        const balance = totals.income - totals.expense;
        const avgMonthlyIncome = totals.income / 12;
        const avgMonthlyExpense = totals.expense / 12;
        const savingsRate = totals.income > 0 ? (balance / totals.income) * 100 : 0;

        // Monthly trends
        const monthlyTrends = Array.from({ length: 12 }, (_, month) => {
            const monthData = totals.byMonth[month] || { income: 0, expense: 0 };
            return {
                month,
                income: monthData.income,
                expense: monthData.expense,
                balance: monthData.income - monthData.expense,
                formattedIncome: formatRupiah(monthData.income),
                formattedExpense: formatRupiah(monthData.expense),
                formattedBalance: formatRupiah(monthData.income - monthData.expense)
            };
        });

        return {
            income: totals.income,
            expense: totals.expense,
            balance,
            avgMonthlyIncome,
            avgMonthlyExpense,
            savingsRate,
            monthlyTrends,
            formattedIncome: formatRupiah(totals.income),
            formattedExpense: formatRupiah(totals.expense),
            formattedBalance: formatRupiah(balance),
            formattedAvgMonthlyIncome: formatRupiah(avgMonthlyIncome),
            formattedAvgMonthlyExpense: formatRupiah(avgMonthlyExpense),
            savingsRateText: `${savingsRate.toFixed(1)}%`
        };
    }, [getYearlyTotals, currentYear]);

    // Category analytics
    const categoryAnalytics = useMemo(() => {
        const categorySpending = {};
        const categoryBudgets = {};
        const categoryStats = {};

        // Calculate spending by category
        Object.entries(monthlyAnalytics.byCategory).forEach(([categoryId, amount]) => {
            const category = categories.find(c => c.id === categoryId);
            if (category) {
                categorySpending[categoryId] = amount;
                categoryBudgets[categoryId] = budgets[categoryId] || 0;

                const utilization = getBudgetUtilization(categoryId, amount);
                const status = getBudgetStatus(categoryId, amount);
                const remaining = getRemainingBudget(categoryId, amount);

                categoryStats[categoryId] = {
                    categoryId,
                    name: category.name,
                    icon: category.icon,
                    color: category.color,
                    spent: amount,
                    budget: budgets[categoryId] || 0,
                    utilization,
                    status,
                    remaining,
                    formattedSpent: formatRupiah(amount),
                    formattedBudget: formatRupiah(budgets[categoryId] || 0),
                    formattedRemaining: formatRupiah(remaining),
                    utilizationText: `${utilization.toFixed(1)}%`,
                    statusText: status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())
                };
            }
        });

        // Add categories with budgets but no spending
        Object.keys(budgets).forEach(categoryId => {
            if (!categorySpending[categoryId] && budgets[categoryId] > 0) {
                const category = categories.find(c => c.id === categoryId);
                if (category) {
                    categoryStats[categoryId] = {
                        categoryId,
                        name: category.name,
                        icon: category.icon,
                        color: category.color,
                        spent: 0,
                        budget: budgets[categoryId],
                        utilization: 0,
                        status: 'under-budget',
                        remaining: budgets[categoryId],
                        formattedSpent: formatRupiah(0),
                        formattedBudget: formatRupiah(budgets[categoryId]),
                        formattedRemaining: formatRupiah(budgets[categoryId]),
                        utilizationText: '0%',
                        statusText: 'Under Budget'
                    };
                }
            }
        });

        // Sort by amount spent (descending)
        const sortedCategories = Object.values(categoryStats).sort((a, b) => b.spent - a.spent);

        // Calculate totals
        const totalBudget = Object.values(categoryStats).reduce((sum, cat) => sum + cat.budget, 0);
        const totalSpent = Object.values(categoryStats).reduce((sum, cat) => sum + cat.spent, 0);

        return {
            categories: sortedCategories,
            totalBudget,
            totalSpent,
            totalRemaining: totalBudget - totalSpent,
            overallUtilization: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
            formattedTotalBudget: formatRupiah(totalBudget),
            formattedTotalSpent: formatRupiah(totalSpent),
            formattedTotalRemaining: formatRupiah(totalBudget - totalSpent),
            overallUtilizationText: `${totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}%`
        };
    }, [monthlyAnalytics.byCategory, budgets, categories, getBudgetUtilization, getBudgetStatus, getRemainingBudget]);

    // Spending trends
    const spendingTrends = useMemo(() => {
        const last6Months = Array.from({ length: 6 }, (_, i) => {
            const date = new Date(currentYear, currentMonth - i, 1);
            return {
                year: date.getFullYear(),
                month: date.getMonth(),
                label: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            };
        }).reverse();

        return last6Months.map(period => {
            const totals = getMonthlyTotals(period.year, period.month);
            return {
                ...period,
                income: totals.income,
                expense: totals.expense,
                balance: totals.income - totals.expense,
                formattedIncome: formatRupiah(totals.income),
                formattedExpense: formatRupiah(totals.expense),
                formattedBalance: formatRupiah(totals.income - totals.expense)
            };
        });
    }, [getMonthlyTotals, currentYear, currentMonth]);

    // Income vs Expense comparison
    const incomeVsExpense = useMemo(() => {
        return yearlyAnalytics.monthlyTrends.map(month => ({
            month: month.month,
            monthName: new Date(currentYear, month.month, 1).toLocaleDateString('en-US', { month: 'short' }),
            income: month.income,
            expense: month.expense,
            formattedIncome: month.formattedIncome,
            formattedExpense: month.formattedExpense
        }));
    }, [yearlyAnalytics.monthlyTrends, currentYear]);

    // Top spending categories
    const topSpendingCategories = useMemo(() => {
        return categoryAnalytics.categories.slice(0, 5);
    }, [categoryAnalytics.categories]);

    // Budget alerts
    const budgetAlerts = useMemo(() => {
        const alerts = [];

        categoryAnalytics.categories.forEach(category => {
            if (category.utilization >= 100) {
                alerts.push({
                    type: 'over-budget',
                    severity: 'high',
                    category: category.name,
                    message: `${category.name} is over budget by ${formatRupiah(category.spent - category.budget)}`,
                    categoryId: category.categoryId
                });
            } else if (category.utilization >= 80) {
                alerts.push({
                    type: 'near-budget',
                    severity: 'medium',
                    category: category.name,
                    message: `${category.name} is at ${category.utilizationText} of budget`,
                    categoryId: category.categoryId
                });
            }
        });

        return alerts.sort((a, b) => {
            const severityOrder = { high: 3, medium: 2, low: 1 };
            return severityOrder[b.severity] - severityOrder[a.severity];
        });
    }, [categoryAnalytics.categories]);

    // Financial health score
    const financialHealthScore = useMemo(() => {
        let score = 0;
        let factors = [];

        // Savings rate factor (0-40 points)
        if (monthlyAnalytics.savingsRate >= 20) {
            score += 40;
            factors.push({ name: 'Savings Rate', points: 40, max: 40, status: 'excellent' });
        } else if (monthlyAnalytics.savingsRate >= 10) {
            score += 30;
            factors.push({ name: 'Savings Rate', points: 30, max: 40, status: 'good' });
        } else if (monthlyAnalytics.savingsRate >= 5) {
            score += 20;
            factors.push({ name: 'Savings Rate', points: 20, max: 40, status: 'fair' });
        } else if (monthlyAnalytics.savingsRate >= 0) {
            score += 10;
            factors.push({ name: 'Savings Rate', points: 10, max: 40, status: 'poor' });
        } else {
            factors.push({ name: 'Savings Rate', points: 0, max: 40, status: 'critical' });
        }

        // Budget adherence factor (0-30 points)
        const overBudgetCategories = categoryAnalytics.categories.filter(cat => cat.status === 'over-budget').length;
        const totalCategoriesWithBudget = categoryAnalytics.categories.filter(cat => cat.budget > 0).length;

        if (totalCategoriesWithBudget === 0) {
            score += 15; // Neutral score
            factors.push({ name: 'Budget Adherence', points: 15, max: 30, status: 'neutral' });
        } else {
            const adherenceRate = ((totalCategoriesWithBudget - overBudgetCategories) / totalCategoriesWithBudget) * 100;
            if (adherenceRate === 100) {
                score += 30;
                factors.push({ name: 'Budget Adherence', points: 30, max: 30, status: 'excellent' });
            } else if (adherenceRate >= 80) {
                score += 25;
                factors.push({ name: 'Budget Adherence', points: 25, max: 30, status: 'good' });
            } else if (adherenceRate >= 60) {
                score += 20;
                factors.push({ name: 'Budget Adherence', points: 20, max: 30, status: 'fair' });
            } else {
                score += 10;
                factors.push({ name: 'Budget Adherence', points: 10, max: 30, status: 'poor' });
            }
        }

        // Income stability factor (0-20 points)
        const incomeVariation = yearlyAnalytics.monthlyTrends.reduce((variation, month, index, array) => {
            if (index === 0) return 0;
            const prevMonth = array[index - 1];
            const change = Math.abs(month.income - prevMonth.income) / prevMonth.income;
            return variation + change;
        }, 0) / Math.max(yearlyAnalytics.monthlyTrends.length - 1, 1);

        if (incomeVariation <= 0.1) {
            score += 20;
            factors.push({ name: 'Income Stability', points: 20, max: 20, status: 'excellent' });
        } else if (incomeVariation <= 0.2) {
            score += 15;
            factors.push({ name: 'Income Stability', points: 15, max: 20, status: 'good' });
        } else if (incomeVariation <= 0.3) {
            score += 10;
            factors.push({ name: 'Income Stability', points: 10, max: 20, status: 'fair' });
        } else {
            score += 5;
            factors.push({ name: 'Income Stability', points: 5, max: 20, status: 'poor' });
        }

        // Expense control factor (0-10 points)
        const expenseGrowthRate = yearlyAnalytics.monthlyTrends.reduce((growth, month, index, array) => {
            if (index === 0) return 0;
            const prevMonth = array[index - 1];
            if (prevMonth.expense === 0) return 0;
            return growth + ((month.expense - prevMonth.expense) / prevMonth.expense);
        }, 0) / Math.max(yearlyAnalytics.monthlyTrends.length - 1, 1);

        if (expenseGrowthRate <= 0) {
            score += 10;
            factors.push({ name: 'Expense Control', points: 10, max: 10, status: 'excellent' });
        } else if (expenseGrowthRate <= 0.05) {
            score += 8;
            factors.push({ name: 'Expense Control', points: 8, max: 10, status: 'good' });
        } else if (expenseGrowthRate <= 0.1) {
            score += 5;
            factors.push({ name: 'Expense Control', points: 5, max: 10, status: 'fair' });
        } else {
            score += 2;
            factors.push({ name: 'Expense Control', points: 2, max: 10, status: 'poor' });
        }

        // Overall rating
        let rating, ratingColor;
        if (score >= 85) {
            rating = 'Excellent';
            ratingColor = 'text-green-600';
        } else if (score >= 70) {
            rating = 'Good';
            ratingColor = 'text-blue-600';
        } else if (score >= 55) {
            rating = 'Fair';
            ratingColor = 'text-yellow-600';
        } else if (score >= 40) {
            rating = 'Poor';
            ratingColor = 'text-orange-600';
        } else {
            rating = 'Critical';
            ratingColor = 'text-red-600';
        }

        return {
            score: Math.round(score),
            rating,
            ratingColor,
            factors,
            maxScore: 100
        };
    }, [monthlyAnalytics.savingsRate, categoryAnalytics.categories, yearlyAnalytics.monthlyTrends]);

    // Get analytics for specific date range
    const getAnalyticsForDateRange = useCallback((startDate, endDate) => {
        const start = new Date(startDate);
        const end = new Date(endDate);

        const filteredTransactions = transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate >= start && transactionDate <= end;
        });

        const totals = filteredTransactions.reduce((acc, transaction) => {
            const amount = getInputValue(transaction.amount);
            if (transaction.type === 'income') {
                acc.income += amount;
            } else {
                acc.expense += amount;
                acc.byCategory[transaction.categoryId] = (acc.byCategory[transaction.categoryId] || 0) + amount;
            }
            return acc;
        }, { income: 0, expense: 0, byCategory: {} });

        const balance = totals.income - totals.expense;
        const savingsRate = totals.income > 0 ? (balance / totals.income) * 100 : 0;

        return {
            income: totals.income,
            expense: totals.expense,
            balance,
            savingsRate,
            byCategory: totals.byCategory,
            transactionCount: filteredTransactions.length,
            formattedIncome: formatRupiah(totals.income),
            formattedExpense: formatRupiah(totals.expense),
            formattedBalance: formatRupiah(balance),
            savingsRateText: `${savingsRate.toFixed(1)}%`
        };
    }, [transactions]);

    // Export analytics data
    const exportAnalyticsData = useCallback(() => {
        const exportData = {
            exportDate: new Date().toISOString(),
            period: {
                year: currentYear,
                month: currentMonth
            },
            monthlyAnalytics,
            yearlyAnalytics,
            categoryAnalytics,
            spendingTrends,
            financialHealthScore,
            budgetAlerts
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-export-${currentYear}-${currentMonth + 1}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [monthlyAnalytics, yearlyAnalytics, categoryAnalytics, spendingTrends, financialHealthScore, budgetAlerts, currentYear, currentMonth]);

    return {
        // Current period info
        currentDate,
        currentYear,
        currentMonth,

        // Analytics data
        monthlyAnalytics,
        yearlyAnalytics,
        categoryAnalytics,
        spendingTrends,
        incomeVsExpense,
        topSpendingCategories,
        budgetAlerts,
        financialHealthScore,

        // Utility functions
        getAnalyticsForDateRange,
        exportAnalyticsData
    };
};

export default useAnalytics;
