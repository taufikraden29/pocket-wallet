import { useState } from 'react';
import { Modal, Button, Input, Badge } from './ui';
import { useToast } from './ui';
import { StorageService } from '../lib/storage';
import { formatRupiahInput, getInputValue, formatRupiah } from '../lib/currency';

const TransferModal = ({ isOpen, onClose, cashAccounts, onTransferSuccess }) => {
    const [formData, setFormData] = useState({
        fromAccountId: '',
        toAccountId: '',
        amount: '',
        description: ''
    });
    const [loading, setLoading] = useState(false);
    const toast = useToast();

    const handleAmountChange = (e) => {
        const formattedValue = formatRupiahInput(e.target.value);
        setFormData(prev => ({ ...prev, amount: formattedValue }));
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

    const getAccountBalance = (accountId) => {
        const transactions = StorageService.getTransactions();
        const account = cashAccounts.find(acc => acc.id === accountId);
        if (!account) return 0;

        const accountTransactions = transactions.filter(t => t.cashAccountId === accountId);
        const balance = accountTransactions.reduce((sum, t) => {
            if (t.type === 'income' || t.type === 'transfer-in') {
                return sum + getInputValue(t.amount);
            } else if (t.type === 'expense' || t.type === 'transfer-out') {
                return sum - getInputValue(t.amount);
            }
            return sum;
        }, account.initialBalance || 0);

        return balance;
    };

    const handleTransfer = async () => {
        // Validation
        if (!formData.fromAccountId) {
            toast.warning('Please select source account');
            return;
        }

        if (!formData.toAccountId) {
            toast.warning('Please select destination account');
            return;
        }

        if (formData.fromAccountId === formData.toAccountId) {
            toast.error('Cannot transfer to the same account');
            return;
        }

        const amount = getInputValue(formData.amount);
        if (!amount || amount <= 0) {
            toast.warning('Please enter valid amount');
            return;
        }

        // Check if source account has enough balance
        const sourceBalance = getAccountBalance(formData.fromAccountId);
        if (amount > sourceBalance) {
            toast.error('Insufficient balance in source account');
            return;
        }

        setLoading(true);

        try {
            const result = StorageService.transferBetweenAccounts(
                formData.fromAccountId,
                formData.toAccountId,
                amount,
                formData.description
            );

            if (result.success) {
                const fromAccount = cashAccounts.find(acc => acc.id === formData.fromAccountId);
                const toAccount = cashAccounts.find(acc => acc.id === formData.toAccountId);
                
                toast.success(`Successfully transferred ${formatRupiah(amount)} from ${fromAccount?.name} to ${toAccount?.name} 🔄`);
                
                // Reset form
                setFormData({
                    fromAccountId: '',
                    toAccountId: '',
                    amount: '',
                    description: ''
                });

                // Call success callback
                if (onTransferSuccess) {
                    onTransferSuccess();
                }

                // Close modal
                onClose();
            } else {
                toast.error(result.error || 'Transfer failed');
            }
        } catch (error) {
            toast.error('Failed to process transfer');
            console.error('Transfer error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fromAccount = cashAccounts.find(acc => acc.id === formData.fromAccountId);
    const toAccount = cashAccounts.find(acc => acc.id === formData.toAccountId);
    const fromBalance = fromAccount ? getAccountBalance(fromAccount.id) : 0;
    const toBalance = toAccount ? getAccountBalance(toAccount.id) : 0;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Transfer Between Accounts"
            size="lg"
        >
            <div className="p-6 space-y-6">
                {/* Transfer Visual */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 text-center">
                            <div className="text-4xl mb-2">{fromAccount ? getAccountIcon(fromAccount.type) : '💰'}</div>
                            <p className="text-sm font-medium text-gray-700">From</p>
                            <p className="text-lg font-bold text-gray-900">
                                {fromAccount ? fromAccount.name : 'Select Account'}
                            </p>
                            {fromAccount && (
                                <Badge variant="info" size="sm" className="mt-2">
                                    Balance: {formatRupiah(fromBalance)}
                                </Badge>
                            )}
                        </div>

                        <div className="flex-shrink-0 mx-4">
                            <div className="h-12 w-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                                <span className="text-2xl">→</span>
                            </div>
                        </div>

                        <div className="flex-1 text-center">
                            <div className="text-4xl mb-2">{toAccount ? getAccountIcon(toAccount.type) : '💰'}</div>
                            <p className="text-sm font-medium text-gray-700">To</p>
                            <p className="text-lg font-bold text-gray-900">
                                {toAccount ? toAccount.name : 'Select Account'}
                            </p>
                            {toAccount && (
                                <Badge variant="success" size="sm" className="mt-2">
                                    Balance: {formatRupiah(toBalance)}
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                    {/* From Account */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            From Account *
                        </label>
                        <select
                            value={formData.fromAccountId}
                            onChange={(e) => setFormData(prev => ({ ...prev, fromAccountId: e.target.value }))}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            required
                        >
                            <option value="">Select source account</option>
                            {cashAccounts.map(account => (
                                <option key={account.id} value={account.id}>
                                    {getAccountIcon(account.type)} {account.name} - {formatRupiah(getAccountBalance(account.id))}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* To Account */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            To Account *
                        </label>
                        <select
                            value={formData.toAccountId}
                            onChange={(e) => setFormData(prev => ({ ...prev, toAccountId: e.target.value }))}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            required
                        >
                            <option value="">Select destination account</option>
                            {cashAccounts
                                .filter(acc => acc.id !== formData.fromAccountId)
                                .map(account => (
                                    <option key={account.id} value={account.id}>
                                        {getAccountIcon(account.type)} {account.name} - {formatRupiah(getAccountBalance(account.id))}
                                    </option>
                                ))}
                        </select>
                    </div>

                    {/* Amount */}
                    <Input
                        type="text"
                        label="Amount *"
                        value={formData.amount}
                        onChange={handleAmountChange}
                        placeholder="Rp 0"
                        icon={
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                        required
                    />

                    {/* Warning for insufficient balance */}
                    {formData.fromAccountId && formData.amount && getInputValue(formData.amount) > fromBalance && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                            <span className="text-red-600">⚠️</span>
                            <p className="text-sm text-red-600 font-medium">
                                Insufficient balance! Available: {formatRupiah(fromBalance)}
                            </p>
                        </div>
                    )}

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description (Optional)
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            rows="3"
                            placeholder="Add notes about this transfer..."
                        />
                    </div>
                </div>

                {/* Transfer Summary */}
                {formData.amount && getInputValue(formData.amount) > 0 && fromAccount && toAccount && (
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 space-y-2">
                        <h4 className="font-semibold text-gray-900 mb-3">📋 Transfer Summary</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-600">Amount</p>
                                <p className="font-bold text-lg text-indigo-600">{formData.amount}</p>
                            </div>
                            <div>
                                <p className="text-gray-600">Fee</p>
                                <p className="font-bold text-green-600">FREE</p>
                            </div>
                        </div>
                        <div className="pt-3 border-t border-indigo-200">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">{fromAccount.name} (After)</span>
                                <span className="font-semibold">{formatRupiah(fromBalance - getInputValue(formData.amount))}</span>
                            </div>
                            <div className="flex justify-between text-sm mt-1">
                                <span className="text-gray-600">{toAccount.name} (After)</span>
                                <span className="font-semibold">{formatRupiah(toBalance + getInputValue(formData.amount))}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                    <Button
                        onClick={handleTransfer}
                        variant="primary"
                        fullWidth
                        loading={loading}
                        disabled={!formData.fromAccountId || !formData.toAccountId || !formData.amount || loading}
                        icon={
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                        }
                    >
                        Transfer Now
                    </Button>
                    <Button
                        onClick={onClose}
                        variant="secondary"
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default TransferModal;
