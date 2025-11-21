import { useState, useEffect } from 'react';
import { StorageService } from '../lib/storage';
import { formatRupiah, getInputValue } from '../lib/currency';
import { Card, ProgressBar } from './ui';

const SummaryDashboard = () => {
    const [monthlyTotals, setMonthlyTotals] = useState({ income: 0, expense: 0, byCategory: {} });
    const [yearlyTotals, setYearlyTotals] = useState({ income: 0, expense: 0, byMonth: {} });
    const [categories, setCategories] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
        loadData();
    }, [selectedMonth, selectedYear]);

    const loadData = () => {
        const monthlyData = StorageService.getMonthlyTotals(selectedYear, selectedMonth);
        const yearlyData = StorageService.getYearlyTotals(selectedYear);
        const loadedCategories = StorageService.getCategories();

        setMonthlyTotals(monthlyData);
        setYearlyTotals(yearlyData);
        setCategories(loadedCategories);
    };

    const formatCurrency = (amount) => {
        return formatRupiah(amount);
    };

    const getBalance = () => {
        return getInputValue(monthlyTotals.income) - getInputValue(monthlyTotals.expense);
    };

    const getYearlyBalance = () => {
        return getInputValue(yearlyTotals.income) - getInputValue(yearlyTotals.expense);
    };

    const getTopCategories = () => {
        return Object.entries(monthlyTotals.byCategory)
            .map(([categoryId, amount]) => {
                const category = categories.find(cat => cat.id === categoryId);
                return { category, amount: getInputValue(amount) };
            })
            .filter(item => item.category)
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);
    };

    const getMonthlyDataForChart = () => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months.map((month, index) => ({
            month,
            income: getInputValue(yearlyTotals.byMonth[index]?.income || 0),
            expense: getInputValue(yearlyTotals.byMonth[index]?.expense || 0)
        }));
    };

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

    const maxCategorySpending = Math.max(...Object.values(monthlyTotals.byCategory).map(getInputValue), 1);

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header with month/year selector */}
            <Card variant="glass" padding="md">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <span>📈</span> Financial Summary
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">Track your income and expenses</p>
                    </div>

                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            className="px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white"
                        >
                            {monthNames.map((month, index) => (
                                <option key={month} value={index}>{month}</option>
                            ))}
                        </select>

                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                            className="px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white"
                        >
                            {years.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Card>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <Card 
                    variant="gradient"
                    padding="md"
                    hover
                    className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm font-medium mb-1">💰 Monthly Income</p>
                            <p className="text-3xl font-bold">{formatCurrency(monthlyTotals.income)}</p>
                        </div>
                        <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">📈</span>
                        </div>
                    </div>
                </Card>

                <Card 
                    variant="gradient"
                    padding="md"
                    hover
                    className="bg-gradient-to-br from-red-500 to-pink-600 text-white shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-red-100 text-sm font-medium mb-1">💸 Monthly Expenses</p>
                            <p className="text-3xl font-bold">{formatCurrency(monthlyTotals.expense)}</p>
                        </div>
                        <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">📉</span>
                        </div>
                    </div>
                </Card>

                <Card 
                    variant="gradient"
                    padding="md"
                    hover
                    className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm font-medium mb-1">💵 Monthly Balance</p>
                            <p className={`text-3xl font-bold ${getBalance() >= 0 ? 'text-white' : 'text-red-200'}`}>
                                {formatCurrency(getBalance())}
                            </p>
                        </div>
                        <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">{getBalance() >= 0 ? '✅' : '⚠️'}</span>
                        </div>
                    </div>
                </Card>

                <Card 
                    variant="gradient"
                    padding="md"
                    hover
                    className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm font-medium mb-1">🎯 Yearly Balance</p>
                            <p className={`text-3xl font-bold ${getYearlyBalance() >= 0 ? 'text-white' : 'text-red-200'}`}>
                                {formatCurrency(getYearlyBalance())}
                            </p>
                        </div>
                        <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">🏆</span>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Categories */}
                <Card variant="glass" padding="md">
                    <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <span>🏷️</span> Top Spending Categories
                    </h4>

                    {getTopCategories().length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4 animate-float">📊</div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No data yet</h3>
                            <p className="text-sm text-gray-600">Start adding transactions to see spending insights</p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {getTopCategories().map(({ category, amount }) => {
                                const percentage = (amount / maxCategorySpending) * 100;
                                return (
                                    <div key={category.id} className="group">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center space-x-3">
                                                <div className="text-2xl transform group-hover:scale-110 transition-transform">
                                                    {category.icon}
                                                </div>
                                                <span className="font-semibold text-gray-900">{category.name}</span>
                                            </div>
                                            <span className="font-bold text-gray-900 text-lg">{formatCurrency(amount)}</span>
                                        </div>
                                        <ProgressBar
                                            value={amount}
                                            max={maxCategorySpending}
                                            variant="primary"
                                            size="md"
                                            animated
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </Card>

                {/* Monthly Overview Chart */}
                <Card variant="glass" padding="md">
                    <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <span>📅</span> Monthly Overview - {selectedYear}
                    </h4>

                    <div className="space-y-5">
                        {getMonthlyDataForChart().map((data, index) => {
                            const maxValue = Math.max(...getMonthlyDataForChart().map(d => Math.max(d.income, d.expense)), 1);
                            return (
                                <div key={data.month} className="group">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-semibold text-gray-900 min-w-[40px]">{data.month}</span>
                                        <div className="flex gap-4 text-sm font-medium">
                                            <span className="text-green-600 flex items-center gap-1">
                                                <span>↑</span> {formatCurrency(data.income)}
                                            </span>
                                            <span className="text-red-600 flex items-center gap-1">
                                                <span>↓</span> {formatCurrency(data.expense)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <ProgressBar
                                            value={data.income}
                                            max={maxValue}
                                            variant="success"
                                            size="sm"
                                            animated
                                        />
                                        <ProgressBar
                                            value={data.expense}
                                            max={maxValue}
                                            variant="danger"
                                            size="sm"
                                            animated
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default SummaryDashboard;
