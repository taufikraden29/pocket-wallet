// Local Storage Service for Financial Data
export class StorageService {
    static STORAGE_KEYS = {
        TRANSACTIONS: 'tracker_transactions',
        CATEGORIES: 'tracker_categories',
        BUDGETS: 'tracker_budgets',
        SETTINGS: 'tracker_settings',
        CASH_ACCOUNTS: 'tracker_cash_accounts'
    };

    // Initialize default data if not exists
    static initializeData() {
        if (!this.getTransactions()) {
            this.setTransactions([]);
        }

        if (!this.getCategories()) {
            this.setDefaultCategories();
        }

        if (!this.getBudgets()) {
            this.setBudgets({});
        }

        if (!this.getSettings()) {
            this.setDefaultSettings();
        }

        if (!this.getCashAccounts()) {
            this.setCashAccounts([]);
        }
    }

    // Transaction methods
    static getTransactions() {
        try {
            const transactions = localStorage.getItem(this.STORAGE_KEYS.TRANSACTIONS);
            return transactions ? JSON.parse(transactions) : [];
        } catch (error) {
            console.error('Error getting transactions:', error);
            return [];
        }
    }

    static setTransactions(transactions) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
            return true;
        } catch (error) {
            console.error('Error setting transactions:', error);
            return false;
        }
    }

    static addTransaction(transaction) {
        const transactions = this.getTransactions();
        const newTransaction = {
            ...transaction,
            id: Date.now().toString(),
            createdAt: new Date().toISOString()
        };
        transactions.unshift(newTransaction);
        return this.setTransactions(transactions);
    }

    static updateTransaction(id, updates) {
        const transactions = this.getTransactions();
        const index = transactions.findIndex(t => t.id === id);
        if (index !== -1) {
            transactions[index] = { ...transactions[index], ...updates };
            return this.setTransactions(transactions);
        }
        return false;
    }

    static deleteTransaction(id) {
        const transactions = this.getTransactions();
        const filteredTransactions = transactions.filter(t => t.id !== id);
        return this.setTransactions(filteredTransactions);
    }

    // Category methods
    static getCategories() {
        try {
            const categories = localStorage.getItem(this.STORAGE_KEYS.CATEGORIES);
            return categories ? JSON.parse(categories) : [];
        } catch (error) {
            console.error('Error getting categories:', error);
            return [];
        }
    }

    static setCategories(categories) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
            return true;
        } catch (error) {
            console.error('Error setting categories:', error);
            return false;
        }
    }

    static addCategory(category) {
        const categories = this.getCategories();
        const newCategory = {
            ...category,
            id: Date.now().toString(),
            createdAt: new Date().toISOString()
        };
        categories.push(newCategory);
        return this.setCategories(categories);
    }

    static updateCategory(id, updates) {
        const categories = this.getCategories();
        const index = categories.findIndex(c => c.id === id);
        if (index !== -1) {
            categories[index] = { ...categories[index], ...updates };
            return this.setCategories(categories);
        }
        return false;
    }

    static deleteCategory(id) {
        const categories = this.getCategories();
        const filteredCategories = categories.filter(c => c.id !== id);
        return this.setCategories(filteredCategories);
    }

    static setDefaultCategories() {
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
        return this.setCategories(defaultCategories);
    }

    // Budget methods
    static getBudgets() {
        try {
            const budgets = localStorage.getItem(this.STORAGE_KEYS.BUDGETS);
            return budgets ? JSON.parse(budgets) : {};
        } catch (error) {
            console.error('Error getting budgets:', error);
            return {};
        }
    }

    static setBudgets(budgets) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
            return true;
        } catch (error) {
            console.error('Error setting budgets:', error);
            return false;
        }
    }

    static setBudget(categoryId, amount) {
        const budgets = this.getBudgets();
        budgets[categoryId] = amount;
        return this.setBudgets(budgets);
    }

    static getBudget(categoryId) {
        const budgets = this.getBudgets();
        return budgets[categoryId] || 0;
    }

    // Settings methods
    static getSettings() {
        try {
            const settings = localStorage.getItem(this.STORAGE_KEYS.SETTINGS);
            return settings ? JSON.parse(settings) : {};
        } catch (error) {
            console.error('Error getting settings:', error);
            return {};
        }
    }

    static setSettings(settings) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error setting settings:', error);
            return false;
        }
    }

    static setDefaultSettings() {
        const defaultSettings = {
            currency: 'USD',
            currencySymbol: '$',
            theme: 'light',
            startDate: new Date().toISOString(),
            notifications: true,
            defaultCashAccountId: null
        };
        return this.setSettings(defaultSettings);
    }

    // Analytics methods
    static getMonthlyTotals(year, month) {
        const transactions = this.getTransactions();
        const filteredTransactions = transactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate.getFullYear() === year && transactionDate.getMonth() === month;
        });

        const totals = {
            income: 0,
            expense: 0,
            byCategory: {}
        };

        filteredTransactions.forEach(transaction => {
            const amount = parseFloat(transaction.amount);
            if (transaction.type === 'income') {
                totals.income += amount;
            } else {
                totals.expense += amount;
                totals.byCategory[transaction.categoryId] = (totals.byCategory[transaction.categoryId] || 0) + amount;
            }
        });

        return totals;
    }

    static getYearlyTotals(year) {
        const transactions = this.getTransactions();
        const filteredTransactions = transactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate.getFullYear() === year;
        });

        const totals = {
            income: 0,
            expense: 0,
            byMonth: {}
        };

        filteredTransactions.forEach(transaction => {
            const amount = parseFloat(transaction.amount);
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
        });

        return totals;
    }

    // Cash Account methods
    static getCashAccounts() {
        try {
            const accounts = localStorage.getItem(this.STORAGE_KEYS.CASH_ACCOUNTS);
            return accounts ? JSON.parse(accounts) : [];
        } catch (error) {
            console.error('Error getting cash accounts:', error);
            return [];
        }
    }

    static setCashAccounts(accounts) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.CASH_ACCOUNTS, JSON.stringify(accounts));
            return true;
        } catch (error) {
            console.error('Error setting cash accounts:', error);
            return false;
        }
    }

    static addCashAccount(accountData) {
        const accounts = this.getCashAccounts();
        const newAccount = {
            ...accountData,
            id: Date.now().toString(),
            initialBalance: accountData.balance || 0,
            createdAt: new Date().toISOString()
        };
        accounts.push(newAccount);
        return this.setCashAccounts(accounts);
    }

    static updateCashAccount(id, updates) {
        const accounts = this.getCashAccounts();
        const index = accounts.findIndex(acc => acc.id === id);
        if (index !== -1) {
            accounts[index] = { 
                ...accounts[index], 
                ...updates,
                updatedAt: new Date().toISOString()
            };
            return this.setCashAccounts(accounts);
        }
        return false;
    }

    static deleteCashAccount(id) {
        const accounts = this.getCashAccounts();
        const filteredAccounts = accounts.filter(acc => acc.id !== id);
        return this.setCashAccounts(filteredAccounts);
    }

    static getCashAccountById(id) {
        const accounts = this.getCashAccounts();
        return accounts.find(acc => acc.id === id);
    }

    // Transfer between cash accounts
    static transferBetweenAccounts(fromAccountId, toAccountId, amount, description = '') {
        try {
            const fromAccount = this.getCashAccountById(fromAccountId);
            const toAccount = this.getCashAccountById(toAccountId);

            if (!fromAccount || !toAccount) {
                throw new Error('Invalid account');
            }

            if (fromAccountId === toAccountId) {
                throw new Error('Cannot transfer to the same account');
            }

            const transferAmount = parseFloat(amount);
            if (isNaN(transferAmount) || transferAmount <= 0) {
                throw new Error('Invalid transfer amount');
            }

            // Create transfer-out transaction (from source account)
            const transferOutTransaction = {
                id: `transfer-out-${Date.now()}`,
                type: 'transfer-out',
                amount: transferAmount,
                cashAccountId: fromAccountId,
                categoryId: 'transfer',
                description: description || `Transfer to ${toAccount.name}`,
                date: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                transferTo: toAccountId
            };

            // Create transfer-in transaction (to destination account)
            const transferInTransaction = {
                id: `transfer-in-${Date.now()}`,
                type: 'transfer-in',
                amount: transferAmount,
                cashAccountId: toAccountId,
                categoryId: 'transfer',
                description: description || `Transfer from ${fromAccount.name}`,
                date: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                transferFrom: fromAccountId
            };

            // Save both transactions
            const transactions = this.getTransactions();
            transactions.unshift(transferOutTransaction);
            transactions.unshift(transferInTransaction);
            this.setTransactions(transactions);

            return {
                success: true,
                transferOut: transferOutTransaction,
                transferIn: transferInTransaction
            };
        } catch (error) {
            console.error('Error transferring between accounts:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Get transfer history
    static getTransferHistory() {
        const transactions = this.getTransactions();
        return transactions.filter(t => 
            t.type === 'transfer-out' || t.type === 'transfer-in'
        );
    }

    // Get transfers for specific account
    static getAccountTransfers(accountId) {
        const transactions = this.getTransactions();
        return transactions.filter(t => 
            (t.type === 'transfer-out' || t.type === 'transfer-in') && 
            t.cashAccountId === accountId
        );
    }

    // Default Cash Account methods
    static getDefaultCashAccount() {
        try {
            const settings = this.getSettings();
            return settings?.defaultCashAccountId || null;
        } catch (error) {
            console.error('Error getting default cash account:', error);
            return null;
        }
    }

    static setDefaultCashAccount(accountId) {
        try {
            const settings = this.getSettings() || {};
            settings.defaultCashAccountId = accountId;
            this.setSettings(settings);
            return true;
        } catch (error) {
            console.error('Error setting default cash account:', error);
            return false;
        }
    }

    static clearDefaultCashAccount() {
        try {
            const settings = this.getSettings() || {};
            settings.defaultCashAccountId = null;
            this.setSettings(settings);
            return true;
        } catch (error) {
            console.error('Error clearing default cash account:', error);
            return false;
        }
    }
}
