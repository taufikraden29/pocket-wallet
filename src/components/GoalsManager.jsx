import { useState, useEffect, useCallback } from 'react';
import { useGoals } from '../hooks/useGoals';
import { useCurrency } from '../hooks/useCurrency';
import { formatDate, formatShortDate, getRelativeTimeString } from '../utils/dateHelpers';
import { validateForm } from '../utils/validation';

// Icons
import { PlusIcon, PencilIcon, TrashIcon, ArchiveIcon, DownloadIcon, UploadIcon, TargetIcon, TrendingUpIcon, CalendarIcon, DollarSignIcon } from 'lucide-react';

/**
 * Goals Manager Component
 * @returns {JSX.Element} Goals Manager UI
 */
const GoalsManager = () => {
    const {
        goals,
        loading,
        error,
        addGoal,
        updateGoal,
        updateGoalProgress,
        deleteGoal,
        getGoalStats,
        calculateGoalProgress,
        getGoalsSortedByPriority,
        getUpcomingGoals,
        getOverdueGoals,
        exportGoals,
        importGoals
    } = useGoals();

    const {
        formatCurrency,
        formatInput,
        handleInputChange,
        handleInputBlur,
        handleInputFocus,
        validateCurrencyInput
    } = useCurrency();

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showProgressModal, setShowProgressModal] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [sortBy, setSortBy] = useState('priority');
    const [filterBy, setFilterBy] = useState('all');
    const [stats, setStats] = useState(null);

    // Form states
    const [formData, setFormData] = useState({
        name: '',
        targetAmount: '',
        currentAmount: '',
        targetDate: '',
        category: 'general',
        priority: 'medium',
        description: ''
    });

    const [progressForm, setProgressForm] = useState({
        contribution: ''
    });

    // Validation rules
    const validationRules = {
        name: { required: true, type: 'categoryName' },
        targetAmount: { required: true, type: 'amount' },
        currentAmount: { required: false, type: 'amount' },
        targetDate: { required: true, type: 'date' },
        category: { required: true },
        priority: { required: true }
    };

    const progressValidationRules = {
        contribution: { required: true, type: 'amount' }
    };

    // Load stats
    useEffect(() => {
        setStats(getGoalStats());
    }, [goals, getGoalStats]);

    // Reset form when modal opens/closes
    useEffect(() => {
        if (showAddModal) {
            setFormData({
                name: '',
                targetAmount: '',
                currentAmount: '',
                targetDate: '',
                category: 'general',
                priority: 'medium',
                description: ''
            });
        }
    }, [showAddModal]);

    useEffect(() => {
        if (showEditModal && selectedGoal) {
            setFormData({
                name: selectedGoal.name,
                targetAmount: formatCurrency(selectedGoal.targetAmount),
                currentAmount: formatCurrency(selectedGoal.currentAmount),
                targetDate: selectedGoal.targetDate ? selectedGoal.targetDate.split('T')[0] : '',
                category: selectedGoal.category,
                priority: selectedGoal.priority,
                description: selectedGoal.description
            });
        }
    }, [showEditModal, selectedGoal, formatCurrency]);

    useEffect(() => {
        if (showProgressModal && selectedGoal) {
            setProgressForm({
                contribution: ''
            });
        }
    }, [showProgressModal, selectedGoal]);

    // Handle form input changes
    const handleFormChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    const handleProgressFormChange = useCallback((e) => {
        const { name, value } = e.target;
        setProgressForm(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    // Submit new goal
    const handleSubmitGoal = useCallback(() => {
        const validation = validateForm(formData, validationRules);

        if (!validation.isValid) {
            alert('Please fix the errors before submitting');
            return;
        }

        const success = addGoal(formData);
        if (success) {
            setShowAddModal(false);
        }
    }, [formData, addGoal]);

    // Submit goal update
    const handleUpdateGoal = useCallback(() => {
        if (!selectedGoal) return;

        const validation = validateForm(formData, validationRules);

        if (!validation.isValid) {
            alert('Please fix the errors before submitting');
            return;
        }

        const updates = {
            name: formData.name,
            targetAmount: formData.targetAmount,
            currentAmount: formData.currentAmount,
            targetDate: formData.targetDate,
            category: formData.category,
            priority: formData.priority,
            description: formData.description
        };

        const success = updateGoal(selectedGoal.id, updates);
        if (success) {
            setShowEditModal(false);
            setSelectedGoal(null);
        }
    }, [selectedGoal, formData, updateGoal]);

    // Submit progress update
    const handleSubmitProgress = useCallback(() => {
        if (!selectedGoal) return;

        const validation = validateForm(progressForm, progressValidationRules);

        if (!validation.isValid) {
            alert('Please enter a valid contribution amount');
            return;
        }

        const success = updateGoalProgress(selectedGoal.id, progressForm.contribution);
        if (success) {
            setShowProgressModal(false);
            setSelectedGoal(null);
        }
    }, [selectedGoal, progressForm, updateGoalProgress]);

    // Handle goal deletion
    const handleDeleteGoal = useCallback((goalId) => {
        if (window.confirm('Are you sure you want to delete this goal?')) {
            deleteGoal(goalId);
        }
    }, [deleteGoal]);

    // Handle file import
    const handleFileImport = useCallback((e) => {
        const file = e.target.files[0];
        if (file) {
            importGoals(file)
                .then(() => {
                    alert('Goals imported successfully!');
                })
                .catch((err) => {
                    alert(`Failed to import goals: ${err.message}`);
                });
        }
    }, [importGoals]);

    // Get filtered and sorted goals
    const getFilteredGoals = useCallback(() => {
        let filtered = goals;

        // Apply filter
        switch (filterBy) {
            case 'active':
                filtered = filtered.filter(g => g.status === 'active');
                break;
            case 'completed':
                filtered = filtered.filter(g => g.status === 'completed');
                break;
            case 'upcoming':
                filtered = getUpcomingGoals();
                break;
            case 'overdue':
                filtered = getOverdueGoals();
                break;
        }

        // Apply sort
        switch (sortBy) {
            case 'priority':
                filtered = getGoalsSortedByPriority();
                break;
            case 'deadline':
                filtered = filtered.sort((a, b) => {
                    if (!a.targetDate) return 1;
                    if (!b.targetDate) return -1;
                    return new Date(a.targetDate) - new Date(b.targetDate);
                });
                break;
            case 'progress':
                filtered = filtered.sort((a, b) => {
                    const progressA = calculateGoalProgress(a).progress;
                    const progressB = calculateGoalProgress(b).progress;
                    return progressB - progressA;
                });
                break;
        }

        return filtered;
    }, [goals, filterBy, sortBy, getUpcomingGoals, getOverdueGoals, getGoalsSortedByPriority, calculateGoalProgress]);

    // Get priority color
    const getPriorityColor = useCallback((priority) => {
        switch (priority) {
            case 'high': return 'text-red-600 bg-red-100';
            case 'medium': return 'text-yellow-600 bg-yellow-100';
            case 'low': return 'text-green-600 bg-green-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    }, []);

    // Get status color
    const getStatusColor = useCallback((goal) => {
        if (goal.completed) return 'text-green-600 bg-green-100';
        if (goal.targetDate && new Date(goal.targetDate) < new Date()) {
            return 'text-red-600 bg-red-100';
        }
        return 'text-blue-600 bg-blue-100';
    }, []);

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Goals</h1>
                <p className="text-gray-600">Track and achieve your financial goals</p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                </div>
            )}

            {/* Stats Cards */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <TargetIcon className="h-8 w-8 text-blue-600 mr-3" />
                            <div>
                                <p className="text-sm text-gray-600">Total Goals</p>
                                <p className="text-2xl font-bold">{stats.totalGoals}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <TrendingUpIcon className="h-8 w-8 text-green-600 mr-3" />
                            <div>
                                <p className="text-sm text-gray-600">Completion Rate</p>
                                <p className="text-2xl font-bold">{stats.completionRateText}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <DollarSignIcon className="h-8 w-8 text-purple-600 mr-3" />
                            <div>
                                <p className="text-sm text-gray-600">Total Target</p>
                                <p className="text-2xl font-bold">{stats.formattedTotalTarget}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <CalendarIcon className="h-8 w-8 text-orange-600 mr-3" />
                            <div>
                                <p className="text-sm text-gray-600">Progress</p>
                                <p className="text-2xl font-bold">{stats.overallProgressText}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <select
                        value={filterBy}
                        onChange={(e) => setFilterBy(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="all">All Goals</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="overdue">Overdue</option>
                    </select>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="priority">Sort by Priority</option>
                        <option value="deadline">Sort by Deadline</option>
                        <option value="progress">Sort by Progress</option>
                    </select>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                    >
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Add Goal
                    </button>

                    <button
                        onClick={exportGoals}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500"
                    >
                        <DownloadIcon className="h-4 w-4 mr-2" />
                        Export
                    </button>

                    <label className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 cursor-pointer">
                        <UploadIcon className="h-4 w-4 mr-2" />
                        Import
                        <input
                            type="file"
                            accept=".json"
                            onChange={handleFileImport}
                            className="hidden"
                        />
                    </label>
                </div>
            </div>

            {/* Goals List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                {getFilteredGoals().length === 0 ? (
                    <div className="text-center py-12">
                        <TargetIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No goals found</h3>
                        <p className="text-gray-600 mb-4">Start by adding your first financial goal</p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Add Goal
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {getFilteredGoals().map((goal) => {
                            const progress = calculateGoalProgress(goal);
                            return (
                                <div key={goal.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                        {/* Goal Info */}
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                                        {goal.name}
                                                    </h3>
                                                    <p className="text-gray-600 text-sm mb-2">
                                                        {goal.description}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 mb-3">
                                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(goal.priority)}`}>
                                                            {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)} Priority
                                                        </span>
                                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(goal)}`}>
                                                            {progress.statusText}
                                                        </span>
                                                        {goal.targetDate && (
                                                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                                                                Due: {formatShortDate(goal.targetDate)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedGoal(goal);
                                                            setShowProgressModal(true);
                                                        }}
                                                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                                        title="Add Progress"
                                                    >
                                                        <PlusIcon className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedGoal(goal);
                                                            setShowEditModal(true);
                                                        }}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                        title="Edit Goal"
                                                    >
                                                        <PencilIcon className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteGoal(goal.id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                        title="Delete Goal"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Progress Bar */}
                                            <div className="mb-3">
                                                <div className="flex justify-between text-sm text-gray-600 mb-1">
                                                    <span>{progress.formattedProgress}</span>
                                                    <span>{formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                        style={{ width: `${Math.min(progress.progress, 100)}%` }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Additional Info */}
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                                                <div>
                                                    <span className="text-gray-600">Remaining:</span>
                                                    <span className="ml-2 font-medium">{progress.formattedRemaining}</span>
                                                </div>
                                                {progress.formattedMonthlyContribution && (
                                                    <div>
                                                        <span className="text-gray-600">Monthly needed:</span>
                                                        <span className="ml-2 font-medium">{progress.formattedMonthlyContribution}</span>
                                                    </div>
                                                )}
                                                <div>
                                                    <span className="text-gray-600">Created:</span>
                                                    <span className="ml-2 font-medium">{getRelativeTimeString(goal.createdAt)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Add Goal Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Goal</h2>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                handleSubmitGoal();
                            }} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Goal Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="e.g., Emergency Fund, Vacation"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Target Amount *
                                    </label>
                                    <input
                                        type="text"
                                        name="targetAmount"
                                        value={formData.targetAmount}
                                        onChange={(e) => handleInputChange(e, setFormData)}
                                        onFocus={(e) => handleInputFocus(e, setFormData)}
                                        onBlur={(e) => handleInputBlur(e, setFormData)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Rp 0"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Current Amount
                                    </label>
                                    <input
                                        type="text"
                                        name="currentAmount"
                                        value={formData.currentAmount}
                                        onChange={(e) => handleInputChange(e, setFormData)}
                                        onFocus={(e) => handleInputFocus(e, setFormData)}
                                        onBlur={(e) => handleInputBlur(e, setFormData)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Rp 0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Target Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="targetDate"
                                        value={formData.targetDate}
                                        onChange={handleFormChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="general">General</option>
                                        <option value="emergency">Emergency Fund</option>
                                        <option value="vacation">Vacation</option>
                                        <option value="education">Education</option>
                                        <option value="home">Home</option>
                                        <option value="car">Car</option>
                                        <option value="retirement">Retirement</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Priority
                                    </label>
                                    <select
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="high">High</option>
                                        <option value="medium">Medium</option>
                                        <option value="low">Low</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleFormChange}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Optional description..."
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                                    >
                                        {loading ? 'Adding...' : 'Add Goal'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 focus:ring-2 focus:ring-gray-500"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Goal Modal */}
            {showEditModal && selectedGoal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Goal</h2>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                handleUpdateGoal();
                            }} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Goal Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Target Amount *
                                    </label>
                                    <input
                                        type="text"
                                        name="targetAmount"
                                        value={formData.targetAmount}
                                        onChange={(e) => handleInputChange(e, setFormData)}
                                        onFocus={(e) => handleInputFocus(e, setFormData)}
                                        onBlur={(e) => handleInputBlur(e, setFormData)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Current Amount
                                    </label>
                                    <input
                                        type="text"
                                        name="currentAmount"
                                        value={formData.currentAmount}
                                        onChange={(e) => handleInputChange(e, setFormData)}
                                        onFocus={(e) => handleInputFocus(e, setFormData)}
                                        onBlur={(e) => handleInputBlur(e, setFormData)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Target Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="targetDate"
                                        value={formData.targetDate}
                                        onChange={handleFormChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="general">General</option>
                                        <option value="emergency">Emergency Fund</option>
                                        <option value="vacation">Vacation</option>
                                        <option value="education">Education</option>
                                        <option value="home">Home</option>
                                        <option value="car">Car</option>
                                        <option value="retirement">Retirement</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Priority
                                    </label>
                                    <select
                                        name="priority"
                                        value={formData.priority}
