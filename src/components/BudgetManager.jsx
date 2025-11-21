import { useState, useEffect } from 'react';
import { StorageService } from '../lib/storage';
import { formatRupiahInput, getInputValue, formatRupiah } from '../lib/currency';

const BudgetManager = () => {
    const [categories, setCategories] = useState([]);
    const [budgets, setBudgets] = useState({});
    const [editingBudget, setEditingBudget] = useState(null);
    const [showBudgetForm, setShowBudgetForm] = useState(false);
    const [formData, setFormData] = useState({ categoryId: '', amount: '' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const loadedCategories = StorageService.getCategories();
        const loadedBudgets = StorageService.getBudgets();
        setCategories(loadedCategories);
        setBudgets(loadedBudgets);
    };

    const expenseCategories = categories.filter(cat => cat.type === 'expense');

    const handleSetBudget = (categoryId) => {
        const currentBudget = budgets[categoryId] || '';
        setFormData({
            categoryId,
            amount: currentBudget ? formatRupiah(currentBudget) : ''
        });
        setEditingBudget(categoryId);
        setShowBudgetForm(true);
    };

    const handleSaveBudget = () => {
        if (formData.categoryId && formData.amount) {
            StorageService.setBudget(formData.categoryId, getInputValue(formData.amount));
            loadData();
            setShowBudgetForm(false);
            setEditingBudget(null);
        }
    };

    const handleDeleteBudget = (categoryId) => {
        if (window.confirm('Are you sure you want to remove this budget?')) {
            const newBudgets = { ...budgets };
            delete newBudgets[categoryId];
            StorageService.setBudgets(newBudgets);
            loadData();
        }
    };

    const getBudgetStatus = (categoryId) => {
        const budget = parseFloat(budgets[categoryId]) || 0;
        if (budget === 0) return { status: 'none', percentage: 0, remaining: 0 };

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyTotals = StorageService.getMonthlyTotals(currentYear, currentMonth);
        const spent = getInputValue(monthlyTotals.byCategory[categoryId]) || 0;
        const remaining = budget - spent;
        const percentage = (spent / budget) * 100;

        let status = 'good';
        if (percentage >= 100) status = 'over';
        else if (percentage >= 80) status = 'warning';

        return { status, percentage, remaining, spent, budget };
    };

    const formatCurrency = (amount) => {
        return formatRupiah(amount);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'over': return 'text-red-600 bg-red-100';
            case 'warning': return 'text-yellow-600 bg-yellow-100';
            case 'good': return 'text-green-600 bg-green-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const handleAmountChange = (e) => {
        const formattedValue = formatRupiahInput(e.target.value);
        setFormData(prev => ({ ...prev, amount: formattedValue }));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">Budget Management</h3>
                    <div className="text-sm text-gray-600">
                        <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-1"></span>
                        On Track
                        <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mr-1 ml-3"></span>
                        Warning
                        <span className="inline-block w-3 h-3 bg-red-500 rounded-full mr-1 ml-3"></span>
                        Over Budget
                    </div>
                </div>
            </div>

            {/* Budget Form Modal */}
            {showBudgetForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full">
                        <h4 className="text-lg font-bold text-gray-900 mb-4">
                            {editingBudget ? 'Edit Budget' : 'Set Budget'}
                        </h4>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Category
                                </label>
                                <select
                                    value={formData.categoryId}
                                    onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    disabled={!!editingBudget}
                                >
                                    <option value="">Select category</option>
                                    {expenseCategories.map(category => (
                                        <option key={category.id} value={category.id}>
                                            {category.icon} {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Budget Amount (Rp)
                                </label>
                                <input
                                    type="text"
                                    value={formData.amount}
                                    onChange={handleAmountChange}
                                    placeholder="0"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex space-x-4 pt-4">
                                <button
                                    onClick={handleSaveBudget}
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                                >
                                    Save Budget
                                </button>
                                <button
                                    onClick={() => {
                                        setShowBudgetForm(false);
                                        setEditingBudget(null);
                                    }}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Budget Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">Total Budgeted</p>
                            <p className="text-2xl font-bold">
                                {formatCurrency(Object.values(budgets).reduce((sum, budget) => sum + getInputValue(budget || 0), 0))}
                            </p>
                        </div>
                        <svg className="h-10 w-10 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">Total Spent</p>
                            <p className="text-2xl font-bold">
                                {formatCurrency(expenseCategories.reduce((sum, cat) => {
                                    const status = getBudgetStatus(cat.id);
                                    return sum + status.spent;
                                }, 0))}
                            </p>
                        </div>
                        <svg className="h-10 w-10 text-green-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">Remaining</p>
                            <p className="text-2xl font-bold">
                                {formatCurrency(expenseCategories.reduce((sum, cat) => {
                                    const status = getBudgetStatus(cat.id);
                                    return sum + Math.max(0, status.remaining);
                                }, 0))}
                            </p>
                        </div>
                        <svg className="h-10 w-10 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Budget List */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4">Category Budgets</h4>

                {expenseCategories.length === 0 ? (
                    <div className="text-center py-8">
                        <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-500">No expense categories available</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {expenseCategories.map(category => {
                            const status = getBudgetStatus(category.id);

                            return (
                                <div key={category.id} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <span className="text-2xl">{category.icon}</span>
                                            <div>
                                                <h5 className="font-medium text-gray-900">{category.name}</h5>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status.status)}`}>
                                                    {status.status === 'over' ? 'Over Budget' :
                                                        status.status === 'warning' ? 'Warning' :
                                                            status.status === 'good' ? 'On Track' : 'No Budget'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex space-x-2">
                                            {status.budget > 0 ? (
                                                <>
                                                    <button
                                                        onClick={() => handleSetBudget(category.id)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteBudget(category.id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => handleSetBudget(category.id)}
                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    Set Budget
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {status.budget > 0 && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm text-gray-600">
                                                <span>Budget: {formatCurrency(status.budget)}</span>
                                                <span>Spent: {formatCurrency(status.spent)}</span>
                                                <span className={status.remaining >= 0 ? 'text-green-600' : 'text-red-600'}>
                                                    {status.remaining >= 0 ? 'Remaining' : 'Over'}: {formatCurrency(Math.abs(status.remaining))}
                                                </span>
                                            </div>

                                            <div className="w-full bg-gray-200 rounded-full h-3">
                                                <div
                                                    className={`h-3 rounded-full transition-all duration-300 ${status.status === 'over' ? 'bg-red-500' :
                                                        status.status === 'warning' ? 'bg-yellow-500' :
                                                            status.status === 'good' ? 'bg-green-500' : 'bg-gray-400'
                                                        }`}
                                                    style={{ width: `${Math.min(status.percentage, 100)}%` }}
                                                ></div>
                                            </div>

                                            <div className="text-xs text-gray-500">
                                                {status.percentage.toFixed(1)}% of budget used
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BudgetManager;
