import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * Custom hook for managing categories
 * @returns {Object} - Categories state and functions
 */
export const useCategories = () => {
    const [categories, setCategories, removeCategories] = useLocalStorage('tracker_categories', []);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initialize default categories if none exist
    const initializeDefaultCategories = useCallback(() => {
        if (categories.length === 0) {
            const defaultCategories = [
                { id: '1', name: 'Food & Dining', type: 'expense', color: '#ef4444', icon: '🍔' },
                { id: '2', name: 'Transportation', type: 'expense', color: '#f97316', icon: '🚗' },
                { id: '3', name: 'Shopping', type: 'expense', color: '#8b5cf6', icon: '🛍️' },
                { id: '4', name: 'Entertainment', type: 'expense', color: '#ec4899', icon: '🎬' },
                { id: '5', name: 'Bills & Utilities', type: 'expense', color: '#06b6d4', icon: '💡' },
                { id: '6', name: 'Healthcare', type: 'expense', color: '#10b981', icon: '🏥' },
                { id: '7', name: 'Education', type: 'expense', color: '#3b82f6', icon: '📚' },
                { id: '8', name: 'Salary', type: 'income', color: '#22c55e', icon: '💰' },
                { id: '9', name: 'Freelance', type: 'income', color: '#84cc16', icon: '💻' },
                { id: '10', name: 'Investment', type: 'income', color: '#eab308', icon: '📈' },
                { id: '11', name: 'Other Income', type: 'income', color: '#6366f1', icon: '💵' },
                { id: '12', name: 'Other Expense', type: 'expense', color: '#64748b', icon: '📝' }
            ];
            setCategories(defaultCategories);
        }
    }, [categories.length, setCategories]);

    // Add a new category
    const addCategory = useCallback((category) => {
        try {
            setLoading(true);
            const newCategory = {
                ...category,
                id: Date.now().toString(),
                createdAt: new Date().toISOString()
            };
            setCategories(prev => [...prev, newCategory]);
            setError(null);
            return newCategory;
        } catch (err) {
            setError('Failed to add category');
            console.error('Error adding category:', err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [setCategories]);

    // Update an existing category
    const updateCategory = useCallback((id, updates) => {
        try {
            setLoading(true);
            setCategories(prev =>
                prev.map(category =>
                    category.id === id
                        ? { ...category, ...updates, updatedAt: new Date().toISOString() }
                        : category
                )
            );
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to update category');
            console.error('Error updating category:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setCategories]);

    // Delete a category
    const deleteCategory = useCallback((id) => {
        try {
            setLoading(true);
            setCategories(prev => prev.filter(category => category.id !== id));
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to delete category');
            console.error('Error deleting category:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setCategories]);

    // Get category by ID
    const getCategory = useCallback((id) => {
        return categories.find(category => category.id === id) || null;
    }, [categories]);

    // Get categories by type (income/expense)
    const getCategoriesByType = useCallback((type) => {
        return categories.filter(category => category.type === type);
    }, [categories]);

    // Get expense categories
    const getExpenseCategories = useCallback(() => {
        return categories.filter(category => category.type === 'expense');
    }, [categories]);

    // Get income categories
    const getIncomeCategories = useCallback(() => {
        return categories.filter(category => category.type === 'income');
    }, [categories]);

    // Get category name by ID
    const getCategoryName = useCallback((id) => {
        const category = getCategory(id);
        return category ? category.name : 'Unknown Category';
    }, [getCategory]);

    // Get category icon by ID
    const getCategoryIcon = useCallback((id) => {
        const category = getCategory(id);
        return category ? category.icon : '📝';
    }, [getCategory]);

    // Get category color by ID
    const getCategoryColor = useCallback((id) => {
        const category = getCategory(id);
        return category ? category.color : '#64748b';
    }, [getCategory]);

    // Check if category name exists (for validation)
    const categoryNameExists = useCallback((name, excludeId = null) => {
        return categories.some(category =>
            category.name.toLowerCase() === name.toLowerCase() && category.id !== excludeId
        );
    }, [categories]);

    // Sort categories by name
    const sortCategoriesByName = useCallback((order = 'asc') => {
        const sorted = [...categories].sort((a, b) => {
            const comparison = a.name.localeCompare(b.name);
            return order === 'asc' ? comparison : -comparison;
        });
        return sorted;
    }, [categories]);

    // Sort categories by type
    const sortCategoriesByType = useCallback(() => {
        return [...categories].sort((a, b) => {
            // Income categories first, then expense
            if (a.type === 'income' && b.type === 'expense') return -1;
            if (a.type === 'expense' && b.type === 'income') return 1;
            return a.name.localeCompare(b.name);
        });
    }, [categories]);

    // Search categories
    const searchCategories = useCallback((searchTerm) => {
        const term = searchTerm.toLowerCase().trim();
        if (!term) return categories;

        return categories.filter(category =>
            category.name.toLowerCase().includes(term) ||
            category.type.toLowerCase().includes(term)
        );
    }, [categories]);

    // Get category statistics
    const getCategoryStats = useCallback(() => {
        const stats = {
            total: categories.length,
            income: 0,
            expense: 0,
            colors: {},
            types: {}
        };

        categories.forEach(category => {
            // Count by type
            if (category.type === 'income') {
                stats.income++;
            } else {
                stats.expense++;
            }

            // Count colors
            stats.colors[category.color] = (stats.colors[category.color] || 0) + 1;

            // Count types
            stats.types[category.type] = (stats.types[category.type] || 0) + 1;
        });

        return stats;
    }, [categories]);

    // Clear all categories
    const clearCategories = useCallback(() => {
        try {
            setLoading(true);
            removeCategories();
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to clear categories');
            console.error('Error clearing categories:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [removeCategories]);

    // Reset to default categories
    const resetToDefaultCategories = useCallback(() => {
        try {
            setLoading(true);
            const defaultCategories = [
                { id: '1', name: 'Food & Dining', type: 'expense', color: '#ef4444', icon: '🍔' },
                { id: '2', name: 'Transportation', type: 'expense', color: '#f97316', icon: '🚗' },
                { id: '3', name: 'Shopping', type: 'expense', color: '#8b5cf6', icon: '🛍️' },
                { id: '4', name: 'Entertainment', type: 'expense', color: '#ec4899', icon: '🎬' },
                { id: '5', name: 'Bills & Utilities', type: 'expense', color: '#06b6d4', icon: '💡' },
                { id: '6', name: 'Healthcare', type: 'expense', color: '#10b981', icon: '🏥' },
                { id: '7', name: 'Education', type: 'expense', color: '#3b82f6', icon: '📚' },
                { id: '8', name: 'Salary', type: 'income', color: '#22c55e', icon: '💰' },
                { id: '9', name: 'Freelance', type: 'income', color: '#84cc16', icon: '💻' },
                { id: '10', name: 'Investment', type: 'income', color: '#eab308', icon: '📈' },
                { id: '11', name: 'Other Income', type: 'income', color: '#6366f1', icon: '💵' },
                { id: '12', name: 'Other Expense', type: 'expense', color: '#64748b', icon: '📝' }
            ];
            setCategories(defaultCategories);
            setError(null);
            return true;
        } catch (err) {
            setError('Failed to reset categories');
            console.error('Error resetting categories:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, [setCategories]);

    return {
        categories,
        loading,
        error,
        initializeDefaultCategories,
        addCategory,
        updateCategory,
        deleteCategory,
        getCategory,
        getCategoriesByType,
        getExpenseCategories,
        getIncomeCategories,
        getCategoryName,
        getCategoryIcon,
        getCategoryColor,
        categoryNameExists,
        sortCategoriesByName,
        sortCategoriesByType,
        searchCategories,
        getCategoryStats,
        clearCategories,
        resetToDefaultCategories
    };
};

export default useCategories;
