import { useState, useEffect, useCallback } from 'react';
import { StorageService } from '../lib/storage';
import { formatRupiahInput, getInputValue, formatRupiah } from '../lib/currency';
import { Button, Card, Modal, Input, Badge, EmptyState } from './ui';
import { useToast } from './ui';
import TransferModal from './TransferModal';

const CashManager = () => {
    const [cashAccounts, setCashAccounts] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [showAccountForm, setShowAccountForm] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [defaultAccountId, setDefaultAccountId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        type: 'wallet',
        balance: '',
        currency: 'IDR'
    });
    const toast = useToast();

    const loadData = useCallback(() => {
        try {
            const loadedAccounts = StorageService.getCashAccounts() || [];
            const loadedTransactions = StorageService.getTransactions() || [];
            const defaultAccount = StorageService.getDefaultCashAccount();
            setCashAccounts(loadedAccounts);
            setTransactions(loadedTransactions);
            setDefaultAccountId(defaultAccount);
        } catch (error) {
            console.error('Error loading cash data:', error);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleAddAccount = () => {
        setFormData({
            name: '',
            type: 'wallet',
            balance: '',
            currency: 'IDR'
        });
        setEditingAccount(null);
        setShowAccountForm(true);
    };

    const handleEditAccount = (account) => {
        setFormData({
            name: account.name,
            type: account.type,
            balance: formatRupiah(account.balance),
            currency: account.currency
        });
        setEditingAccount(account);
        setShowAccountForm(true);
    };

    const handleSaveAccount = () => {
        if (!formData.name.trim()) {
            toast.warning('Account name is required');
            return;
        }

        try {
            const accountData = {
                ...formData,
                balance: getInputValue(formData.balance)
            };

            if (editingAccount) {
                StorageService.updateCashAccount(editingAccount.id, accountData);
                toast.success('Account updated successfully! 💰');
            } else {
                StorageService.addCashAccount(accountData);
                toast.success('Account added successfully! ✅');
            }

            loadData();
            setShowAccountForm(false);
            setEditingAccount(null);
        } catch (error) {
            toast.error('Failed to save account');
            console.error('Error saving account:', error);
        }
    };

    const handleDeleteAccount = (accountId) => {
        if (window.confirm('Are you sure you want to delete this cash account?')) {
            try {
                StorageService.deleteCashAccount(accountId);
                // Clear default if deleting default account
                if (accountId === defaultAccountId) {
                    StorageService.clearDefaultCashAccount();
                }
                toast.success('Account deleted successfully');
                loadData();
            } catch (error) {
                toast.error('Failed to delete account');
                console.error('Error deleting account:', error);
            }
        }
    };

    const handleSetDefaultAccount = (accountId) => {
        try {
            if (accountId === defaultAccountId) {
                // Unset default
                StorageService.clearDefaultCashAccount();
                toast.success('Default account removed');
            } else {
                // Set as default
                StorageService.setDefaultCashAccount(accountId);
                const account = cashAccounts.find(acc => acc.id === accountId);
                toast.success(`${account?.name} set as default account ⭐`);
            }
            loadData();
        } catch (error) {
            toast.error('Failed to update default account');
            console.error('Error setting default account:', error);
        }
    };

    const getAccountTransactions = (accountId) => {
        return transactions.filter(t => t.cashAccountId === accountId);
    };

    const calculateAccountBalance = (accountId) => {
        const account = cashAccounts.find(acc => acc.id === accountId);
        if (!account) return 0;

        const accountTransactions = getAccountTransactions(accountId);
        const transactionTotal = accountTransactions.reduce((sum, t) => {
            if (t.type === 'income' || t.type === 'transfer-in') {
                return sum + getInputValue(t.amount);
            } else if (t.type === 'expense' || t.type === 'transfer-out') {
                return sum - getInputValue(t.amount);
            }
            return sum;
        }, 0);

        return account.initialBalance + transactionTotal;
    };

    const getTransferHistory = () => {
        return transactions
            .filter(t => t.type === 'transfer-out' || t.type === 'transfer-in')
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 10);
    };

    const getTotalBalance = () => {
        return cashAccounts.reduce((total, account) => {
            return total + calculateAccountBalance(account.id);
        }, 0);
    };

    const formatCurrency = (amount, currency = 'IDR') => {
        if (currency === 'IDR') {
            return formatRupiah(amount);
        }
        const symbols = {
            USD: '$',
            EUR: '€',
            GBP: '£',
            JPY: '¥'
        };
        const symbol = symbols[currency] || currency;
        return `${symbol}${parseFloat(amount).toFixed(2)}`;
    };

    const getAccountIcon = (type) => {
        const icons = {
            wallet: '👛',
            bank: '🏦',
            cash: '💵',
            card: '💳',
            digital: '📱'
        };
        return icons[type] || '💰';
    };

    const accountTypes = [
        { value: 'wallet', label: 'Wallet/Cash' },
        { value: 'bank', label: 'Bank Account' },
        { value: 'card', label: 'Credit/Debit Card' },
        { value: 'digital', label: 'Digital Wallet' }
    ];

    const currencies = [
        { value: 'IDR', label: 'Indonesian Rupiah (Rp)' },
        { value: 'USD', label: 'US Dollar ($)' },
        { value: 'EUR', label: 'Euro (€)' },
        { value: 'GBP', label: 'British Pound (£)' },
        { value: 'JPY', label: 'Japanese Yen (¥)' }
    ];

    const handleBalanceChange = (e) => {
        const formattedValue = formatRupiahInput(e.target.value);
        setFormData(prev => ({ ...prev, balance: formattedValue }));
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <Card variant="glass" padding="md">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <span>💵</span> Cash Management
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">Manage your cash accounts and balances</p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <Button
                            onClick={() => setShowTransferModal(true)}
                            variant="success"
                            size="md"
                            disabled={cashAccounts.length < 2}
                            icon={
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                            }
                        >
                            Transfer
                        </Button>
                        <Button
                            onClick={handleAddAccount}
                            variant="primary"
                            size="md"
                            icon={
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                            }
                        >
                            Add Account
                        </Button>
                    </div>
                </div>
                {cashAccounts.length < 2 && cashAccounts.length > 0 && (
                    <div className="mt-4 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                        <span>💡</span>
                        <p className="text-sm text-amber-800">
                            Add at least 2 accounts to enable transfer feature
                        </p>
                    </div>
                )}
            </Card>

            {/* Transfer Modal */}
            <TransferModal
                isOpen={showTransferModal}
                onClose={() => setShowTransferModal(false)}
                cashAccounts={cashAccounts}
                onTransferSuccess={loadData}
            />

            {/* Account Form Modal */}
            <Modal
                isOpen={showAccountForm}
                onClose={() => {
                    setShowAccountForm(false);
                    setEditingAccount(null);
                }}
                title={editingAccount ? 'Edit Account' : 'Add New Account'}
                size="md"
            >
                <div className="p-6">
                    <div className="space-y-4">
                        <Input
                            type="text"
                            label="Account Name *"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Enter account name"
                            required
                        />

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Account Type
                            </label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            >
                                {accountTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {getAccountIcon(type.value)} {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Input
                            type="text"
                            label="Initial Balance"
                            value={formData.balance}
                            onChange={handleBalanceChange}
                            placeholder="Rp 0"
                        />

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Currency
                            </label>
                            <select
                                value={formData.currency}
                                onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            >
                                {currencies.map(currency => (
                                    <option key={currency.value} value={currency.value}>
                                        {currency.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button
                                onClick={handleSaveAccount}
                                variant="primary"
                                fullWidth
                            >
                                {editingAccount ? 'Update Account' : 'Add Account'}
                            </Button>
                            <Button
                                onClick={() => {
                                    setShowAccountForm(false);
                                    setEditingAccount(null);
                                }}
                                variant="secondary"
                                fullWidth
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Total Balance Card */}
            <Card 
                variant="gradient"
                padding="md"
                hover
                className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-purple-100 text-sm font-medium mb-1">💰 Total Cash Balance</p>
                        <p className="text-4xl font-bold">{formatCurrency(getTotalBalance())}</p>
                        <p className="text-purple-100 text-sm mt-2">{cashAccounts.length} account(s)</p>
                    </div>
                    <div className="h-20 w-20 bg-white/20 rounded-2xl flex items-center justify-center">
                        <span className="text-5xl">💵</span>
                    </div>
                </div>
            </Card>

            {/* Cash Accounts List */}
            <Card variant="glass" padding="md">
                <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span>🏦</span> Cash Accounts
                </h4>

                {cashAccounts.length === 0 ? (
                    <EmptyState
                        icon={
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        }
                        title="No cash accounts yet"
                        description="Add your first cash account to start managing your finances"
                        action={handleAddAccount}
                        actionLabel="Add Cash Account"
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {cashAccounts.map(account => {
                            const currentBalance = calculateAccountBalance(account.id);
                            const transactionCount = getAccountTransactions(account.id).length;

                            return (
                                <Card
                                    key={account.id}
                                    variant="bordered"
                                    padding="md"
                                    hover
                                    className="group"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="text-4xl transform group-hover:scale-110 transition-transform">
                                                {getAccountIcon(account.type)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h5 className="font-semibold text-gray-900">{account.name}</h5>
                                                    {account.id === defaultAccountId && (
                                                        <Badge variant="gradient" size="xs">
                                                            ⭐ Default
                                                        </Badge>
                                                    )}
                                                </div>
                                                <Badge variant="default" size="sm" className="mt-1">
                                                    {accountTypes.find(t => t.value === account.type)?.label}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => handleSetDefaultAccount(account.id)}
                                                className={`p-2 rounded-lg transition-colors ${
                                                    account.id === defaultAccountId
                                                        ? 'text-yellow-600 bg-yellow-50 hover:bg-yellow-100'
                                                        : 'text-gray-400 hover:text-yellow-600 hover:bg-yellow-50'
                                                }`}
                                                title={account.id === defaultAccountId ? 'Remove as default' : 'Set as default'}
                                            >
                                                <svg className="w-5 h-5" fill={account.id === defaultAccountId ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleEditAccount(account)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Edit account"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleDeleteAccount(account.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete account"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                                            <span className="text-sm font-medium text-gray-700">Current Balance</span>
                                            <span className={`text-xl font-bold ${currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {formatCurrency(currentBalance, account.currency)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Initial Balance</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {formatCurrency(account.initialBalance, account.currency)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Transactions</span>
                                            <Badge variant="primary" size="sm">{transactionCount}</Badge>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Currency</span>
                                            <Badge variant="info" size="sm">{account.currency}</Badge>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Recent Transactions by Account */}
            <Card variant="glass" padding="md">
                <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span>📝</span> Recent Cash Transactions
                </h4>

                <div className="space-y-4">
                    {cashAccounts.map(account => {
                        const accountTransactions = getAccountTransactions(account.id)
                            .sort((a, b) => new Date(b.date) - new Date(a.date))
                            .slice(0, 3);

                        if (accountTransactions.length === 0) return null;

                        return (
                            <div key={account.id} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex items-center space-x-2 mb-3">
                                    <span className="text-xl">{getAccountIcon(account.type)}</span>
                                    <h5 className="font-medium text-gray-900">{account.name}</h5>
                                    <span className="text-sm text-gray-500">
                                        ({formatCurrency(calculateAccountBalance(account.id), account.currency)})
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    {accountTransactions.map(transaction => {
                                        const category = StorageService.getCategoryById(transaction.categoryId);
                                        return (
                                            <div key={transaction.id} className="flex items-center justify-between text-sm">
                                                <div className="flex items-center space-x-2">
                                                    <span>{category?.icon || '📝'}</span>
                                                    <div>
                                                        <span className="font-medium text-gray-900">{transaction.description}</span>
                                                        <span className="text-gray-500 ml-2">
                                                            {new Date(transaction.date).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className={`font-medium ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                                                    }`}>
                                                    {transaction.type === 'income' ? '+' : '-'}
                                                    {formatCurrency(transaction.amount, account.currency)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {cashAccounts.length === 0 || cashAccounts.every(acc => getAccountTransactions(acc.id).length === 0) && (
                    <EmptyState
                        icon={
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        }
                        title="No transactions yet"
                        description="Start adding transactions to your cash accounts"
                    />
                )}
            </Card>

            {/* Transfer History */}
            {getTransferHistory().length > 0 && (
                <Card variant="glass" padding="md">
                    <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <span>🔄</span> Transfer History
                    </h4>

                    <div className="space-y-3">
                        {getTransferHistory().map((transfer) => {
                            const isOut = transfer.type === 'transfer-out';
                            const account = cashAccounts.find(acc => acc.id === transfer.cashAccountId);
                            const relatedAccountId = isOut ? transfer.transferTo : transfer.transferFrom;
                            const relatedAccount = cashAccounts.find(acc => acc.id === relatedAccountId);

                            return (
                                <div
                                    key={transfer.id}
                                    className="flex items-center justify-between p-4 bg-white border-2 border-gray-100 rounded-xl hover:shadow-md transition-all"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                                            isOut 
                                                ? 'bg-gradient-to-br from-red-100 to-pink-100' 
                                                : 'bg-gradient-to-br from-green-100 to-emerald-100'
                                        }`}>
                                            <span className="text-2xl">
                                                {isOut ? '📤' : '📥'}
                                            </span>
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h5 className="font-semibold text-gray-900">
                                                    {isOut ? 'Transfer Out' : 'Transfer In'}
                                                </h5>
                                                <Badge 
                                                    variant={isOut ? 'danger' : 'success'} 
                                                    size="xs"
                                                >
                                                    {isOut ? 'OUT' : 'IN'}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-gray-600">
                                                {account && (
                                                    <span className="font-medium">{getAccountIcon(account.type)} {account.name}</span>
                                                )}
                                                <span className="mx-2">→</span>
                                                {relatedAccount && (
                                                    <span className="font-medium">{getAccountIcon(relatedAccount.type)} {relatedAccount.name}</span>
                                                )}
                                            </p>
                                            {transfer.description && (
                                                <p className="text-xs text-gray-500 mt-1">{transfer.description}</p>
                                            )}
                                        </div>

                                        <div className="text-right">
                                            <p className={`text-lg font-bold ${
                                                isOut ? 'text-red-600' : 'text-green-600'
                                            }`}>
                                                {isOut ? '-' : '+'} {formatCurrency(transfer.amount)}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(transfer.date).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {getTransferHistory().length >= 10 && (
                        <div className="mt-4 text-center">
                            <p className="text-sm text-gray-500">
                                Showing latest 10 transfers
                            </p>
                        </div>
                    )}
                </Card>
            )}
        </div>
    );
};

export default CashManager;
