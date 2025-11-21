import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { useCurrency } from './useCurrency';
import { calculateSavingsTimeline } from '../utils/calculations';

/**
 * Custom hook for managing financial goals and savings tracker
 * @returns {Object} - Goals state and functions
 */
export const useGoals = () => {
    const [goals, setGoals, removeGoals] = useLocalStorage('tracker_goals', []);
    const { formatCurrency, getNumericValue } = useCurrency();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Add new goal
    const addGoal = useCallback((goalData) => {
        try {
            setLoading(true);

            const newGoal = {
                id: Date.now().toString(),
                name: goalData.name.trim(),
                targetAmount: getNumericValue(goalData.targetAmount),
                currentAmount: getNumericValue(goalData.currentAmount) || 0,
                targetDate: goalData.targetDate,
                category: goalData.category || 'general',
                priority: goalData.priority || 'medium',
                description: goalData.description || '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                status: 'active',
                completed: false
            };

            // Validate goal data
            if (!newGoal.name) {
                throw new Error('Goal name is required');
            }

            if (newGoal.targetAmount <= 0) {
                throw new Error('Target amount must be greater than 0');
            }

            if (newGoal.currentAmount < 0) {
                throw new Error('Current amount cannot be negative');
            }

            if (newGoal.currentAmount > newGoal.targetAmount) {
                throw new Error('Current amount cannot exceed target amount');
            }

            setGoals(prev => [...prev, newGoal]);
            setError(null);
            return true;
        } catch (err) {
            setError(err.message);
            console.error('Error adding goal:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setGoals, getNumericValue]);

    // Update goal
    const updateGoal = useCallback((goalId, updates) => {
        try {
            setLoading(true);

            setGoals(prev => prev.map(goal => {
                if (goal.id === goalId) {
                    const updatedGoal = { ...goal, ...updates };

                    // Validate updates
                    if (updates.targetAmount !== undefined && updates.targetAmount <= 0) {
                        throw new Error('Target amount must be greater than 0');
                    }

                    if (updates.currentAmount !== undefined) {
                        const currentAmount = getNumericValue(updates.currentAmount);
                        if (currentAmount < 0) {
                            throw new Error('Current amount cannot be negative');
                        }
                        if (currentAmount > goal.targetAmount) {
                            throw new Error('Current amount cannot exceed target amount');
                        }
                        updatedGoal.currentAmount = currentAmount;
                    }

                    // Check if goal is completed
                    if (updatedGoal.currentAmount >= updatedGoal.targetAmount) {
                        updatedGoal.status = 'completed';
                        updatedGoal.completed = true;
                        updatedGoal.completedAt = new Date().toISOString();
                    } else if (updatedGoal.status === 'completed') {
                        updatedGoal.status = 'active';
                        updatedGoal.completed = false;
                        delete updatedGoal.completedAt;
                    }

                    updatedGoal.updatedAt = new Date().toISOString();
                    return updatedGoal;
                }
                return goal;
            }));

            setError(null);
            return true;
        } catch (err) {
            setError(err.message);
            console.error('Error updating goal:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setGoals, getNumericValue]);

    // Update goal progress (add contribution)
    const updateGoalProgress = useCallback((goalId, contribution) => {
        try {
            setLoading(true);

            const contributionAmount = getNumericValue(contribution);

            if (contributionAmount <= 0) {
                throw new Error('Contribution must be greater than 0');
            }

            setGoals(prev => prev.map(goal => {
                if (goal.id === goalId) {
                    const newAmount = goal.currentAmount + contributionAmount;
                    const updatedGoal = {
                        ...goal,
                        currentAmount: newAmount,
                        updatedAt: new Date().toISOString()
                    };

                    // Check if goal is completed
                    if (newAmount >= goal.targetAmount) {
                        updatedGoal.status = 'completed';
                        updatedGoal.completed = true;
                        updatedGoal.completedAt = new Date().toISOString();
                    }

                    return updatedGoal;
                }
                return goal;
            }));

            setError(null);
            return true;
        } catch (err) {
            setError(err.message);
            console.error('Error updating goal progress:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setGoals, getNumericValue]);

    // Delete goal
    const deleteGoal = useCallback((goalId) => {
        try {
            setLoading(true);
            setGoals(prev => prev.filter(goal => goal.id !== goalId));
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to delete goal');
            console.error('Error deleting goal:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setGoals]);

    // Get goal by ID
    const getGoal = useCallback((goalId) => {
        return goals.find(goal => goal.id === goalId);
    }, [goals]);

    // Get goals by status
    const getGoalsByStatus = useCallback((status) => {
        return goals.filter(goal => goal.status === status);
    }, [goals]);

    // Get active goals
    const getActiveGoals = useCallback(() => {
        return goals.filter(goal => goal.status === 'active');
    }, [goals]);

    // Get completed goals
    const getCompletedGoals = useCallback(() => {
        return goals.filter(goal => goal.status === 'completed');
    }, [goals]);

    // Get goals by category
    const getGoalsByCategory = useCallback((category) => {
        return goals.filter(goal => goal.category === category);
    }, [goals]);

    // Get goals by priority
    const getGoalsByPriority = useCallback((priority) => {
        return goals.filter(goal => goal.priority === priority);
    }, [goals]);

    // Calculate goal statistics
    const getGoalStats = useCallback(() => {
        const totalGoals = goals.length;
        const activeGoals = goals.filter(g => g.status === 'active').length;
        const completedGoals = goals.filter(g => g.status === 'completed').length;
        const totalTargetAmount = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
        const totalCurrentAmount = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
        const totalRemainingAmount = totalTargetAmount - totalCurrentAmount;
        const overallProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;

        // Category breakdown
        const categoryStats = {};
        goals.forEach(goal => {
            if (!categoryStats[goal.category]) {
                categoryStats[goal.category] = {
                    count: 0,
                    targetAmount: 0,
                    currentAmount: 0,
                    completed: 0
                };
            }
            categoryStats[goal.category].count++;
            categoryStats[goal.category].targetAmount += goal.targetAmount;
            categoryStats[goal.category].currentAmount += goal.currentAmount;
            if (goal.completed) {
                categoryStats[goal.category].completed++;
            }
        });

        // Priority breakdown
        const priorityStats = {
            high: { count: 0, completed: 0 },
            medium: { count: 0, completed: 0 },
            low: { count: 0, completed: 0 }
        };
        goals.forEach(goal => {
            priorityStats[goal.priority].count++;
            if (goal.completed) {
                priorityStats[goal.priority].completed++;
            }
        });

        return {
            totalGoals,
            activeGoals,
            completedGoals,
            completionRate: totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0,
            totalTargetAmount,
            totalCurrentAmount,
            totalRemainingAmount,
            overallProgress,
            formattedTotalTarget: formatCurrency(totalTargetAmount),
            formattedTotalCurrent: formatCurrency(totalCurrentAmount),
            formattedTotalRemaining: formatCurrency(totalRemainingAmount),
            overallProgressText: `${overallProgress.toFixed(1)}%`,
            completionRateText: `${totalGoals > 0 ? ((completedGoals / totalGoals) * 100).toFixed(1) : 0}%`,
            categoryStats,
            priorityStats
        };
    }, [goals, formatCurrency]);

    // Calculate individual goal progress
    const calculateGoalProgress = useCallback((goal) => {
        const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
        const remaining = goal.targetAmount - goal.currentAmount;
        const daysRemaining = goal.targetDate
            ? Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24))
            : null;

        // Calculate timeline projection
        let monthsToComplete = null;
        let monthlyContributionNeeded = null;

        if (goal.currentAmount < goal.targetAmount && daysRemaining && daysRemaining > 0) {
            const monthsNeeded = daysRemaining / 30.44; // Average days per month
            const remainingAmount = goal.targetAmount - goal.currentAmount;
            monthlyContributionNeeded = remainingAmount / monthsNeeded;
            monthsToComplete = monthsNeeded;
        }

        return {
            progress,
            remaining,
            daysRemaining,
            monthsToComplete,
            monthlyContributionNeeded,
            formattedProgress: `${progress.toFixed(1)}%`,
            formattedRemaining: formatCurrency(remaining),
            formattedMonthlyContribution: monthlyContributionNeeded ? formatCurrency(monthlyContributionNeeded) : null,
            isOnTrack: daysRemaining ? progress >= ((goal.targetDate - new Date(goal.createdAt)) / (goal.targetDate - new Date()) * 100) : null,
            statusText: goal.completed ? 'Completed' : daysRemaining && daysRemaining <= 0 ? 'Overdue' : 'In Progress'
        };
    }, [formatCurrency]);

    // Get goals sorted by priority
    const getGoalsSortedByPriority = useCallback(() => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return [...goals].sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }, [goals]);

    // Get goals sorted by deadline
    const getGoalsSortedByDeadline = useCallback(() => {
        return [...goals].sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            if (!a.targetDate) return 1;
            if (!b.targetDate) return -1;
            return new Date(a.targetDate) - new Date(b.targetDate);
        });
    }, [goals]);

    // Get goals sorted by progress
    const getGoalsSortedByProgress = useCallback(() => {
        return [...goals].sort((a, b) => {
            const progressA = calculateGoalProgress(a).progress;
            const progressB = calculateGoalProgress(b).progress;
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return progressB - progressA;
        });
    }, [goals, calculateGoalProgress]);

    // Get upcoming goals (due within next 30 days)
    const getUpcomingGoals = useCallback(() => {
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

        return goals.filter(goal =>
            !goal.completed &&
            goal.targetDate &&
            new Date(goal.targetDate) <= thirtyDaysFromNow
        );
    }, [goals]);

    // Get overdue goals
    const getOverdueGoals = useCallback(() => {
        const now = new Date();

        return goals.filter(goal =>
            !goal.completed &&
            goal.targetDate &&
            new Date(goal.targetDate) < now
        );
    }, [goals]);

    // Calculate savings projection
    const calculateSavingsProjection = useCallback((goal, monthlyContribution) => {
        if (!goal.targetDate) return null;

        const targetDate = new Date(goal.targetDate);
        const now = new Date();
        const monthsRemaining = Math.max(0, (targetDate.getFullYear() - now.getFullYear()) * 12 + (targetDate.getMonth() - now.getMonth()));

        const projection = calculateSavingsTimeline(
            goal.targetAmount - goal.currentAmount,
            monthlyContribution,
            0 // No interest for simple projection
        );

        return {
            monthsRemaining,
            canAchieve: projection.months <= monthsRemaining,
            projectedCompletionDate: new Date(now.getFullYear(), now.getMonth() + projection.months, now.getDate()),
            finalAmount: goal.currentAmount + (monthlyContribution * monthsRemaining),
            monthlyContributionNeeded: projection.months < Infinity ? monthlyContribution : null
        };
    }, []);

    // Archive completed goals
    const archiveCompletedGoals = useCallback(() => {
        try {
            setLoading(true);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const goalsToArchive = goals.filter(goal =>
                goal.completed &&
                goal.completedAt &&
                new Date(goal.completedAt) < thirtyDaysAgo
            );

            if (goalsToArchive.length === 0) {
                setError('No goals to archive');
                return false;
            }

            // In a real app, this would move to a separate archive collection
            // For now, we'll just remove them
            setGoals(prev => prev.filter(goal =>
                !goalsToArchive.some(archivedGoal => archivedGoal.id === goal.id)
            ));

            setError(null);
            return true;
        } catch (err) {
            setError('Failed to archive goals');
            console.error('Error archiving goals:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [goals, setGoals]);

    // Clear all goals
    const clearGoals = useCallback(() => {
        try {
            setLoading(true);
            removeGoals();
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to clear goals');
            console.error('Error clearing goals:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [removeGoals]);

    // Export goals data
    const exportGoals = useCallback(() => {
        try {
            const exportData = {
                exportDate: new Date().toISOString(),
                goals,
                stats: getGoalStats()
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `goals-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            return true;
        } catch (err) {
            setError('Failed to export goals');
            console.error('Error exporting goals:', err);
            return false;
        }
    }, [goals, getGoalStats]);

    // Import goals data
    const importGoals = useCallback((file) => {
        return new Promise((resolve, reject) => {
            try {
                setLoading(true);
                const reader = new FileReader();

                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        if (data.goals && Array.isArray(data.goals)) {
                            // Validate and clean imported goals
                            const validGoals = data.goals.map(goal => ({
                                ...goal,
                                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                                createdAt: goal.createdAt || new Date().toISOString(),
                                updatedAt: new Date().toISOString(),
                                status: goal.currentAmount >= goal.targetAmount ? 'completed' : 'active',
                                completed: goal.currentAmount >= goal.targetAmount
                            }));

                            setGoals(prev => [...prev, ...validGoals]);
                            setError(null);
                            resolve(true);
                        } else {
                            throw new Error('Invalid goals data format');
                        }
                    } catch (parseErr) {
                        setError('Failed to parse goals data');
                        reject(parseErr);
                    } finally {
                        setLoading(false);
                    }
                };

                reader.onerror = () => {
                    setError('Failed to read goals file');
                    reject(new Error('File read error'));
                    setLoading(false);
                };

                reader.readAsText(file);
            } catch (err) {
                setError('Failed to import goals');
                reject(err);
                setLoading(false);
            }
        });
    }, [setGoals]);

    return {
        goals,
        loading,
        error,
        addGoal,
        updateGoal,
        updateGoalProgress,
        deleteGoal,
        getGoal,
        getGoalsByStatus,
        getActiveGoals,
        getCompletedGoals,
        getGoalsByCategory,
        getGoalsByPriority,
        getGoalStats,
        calculateGoalProgress,
        getGoalsSortedByPriority,
        getGoalsSortedByDeadline,
        getGoalsSortedByProgress,
        getUpcomingGoals,
        getOverdueGoals,
        calculateSavingsProjection,
        archiveCompletedGoals,
        clearGoals,
        exportGoals,
        importGoals
    };
};

export default useGoals;
