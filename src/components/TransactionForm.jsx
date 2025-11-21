import { useState, useEffect } from 'react';
import { StorageService } from '../lib/storage';
import { formatRupiahInput, getInputValue, formatRupiah } from '../lib/currency';
import { Button, Input, Badge } from './ui';
import ImageUpload from './ImageUpload';
import AppwriteStorageService from '../lib/appwriteStorage';
import { useToast } from './ui/Toast';

const TransactionForm = ({ transaction, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        type: 'expense',
        categoryId: '',
        cashAccountId: '',
        date: new Date().toISOString().split('T')[0]
    });
    const [categories, setCategories] = useState([]);
    const [cashAccounts, setCashAccounts] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const toast = useToast();

    useEffect(() => {
        const loadedCategories = StorageService.getCategories();
        const loadedCashAccounts = StorageService.getCashAccounts();
        const defaultCashAccountId = StorageService.getDefaultCashAccount();
        
        setCategories(loadedCategories);
        setCashAccounts(loadedCashAccounts);

        if (transaction) {
            // Editing existing transaction
            setFormData({
                description: transaction.description || '',
                amount: transaction.amount ? formatRupiah(transaction.amount) : '',
                type: transaction.type || 'expense',
                categoryId: transaction.categoryId || '',
                cashAccountId: transaction.cashAccountId || '',
                date: transaction.date || new Date().toISOString().split('T')[0]
            });
        } else {
            // New transaction - auto-select default account
            setFormData(prev => ({
                ...prev,
                cashAccountId: defaultCashAccountId || ''
            }));
        }
    }, [transaction]);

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

    const filteredCategories = categories.filter(cat => cat.type === formData.type);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.description || !formData.amount || !formData.categoryId) {
            toast.error('Please fill in all required fields');
            return;
        }

        // Check if Appwrite is configured when image is selected
        if (selectedImage && !AppwriteStorageService.isConfigured()) {
            toast.error('⚠️ Appwrite not configured. Please setup appwrite.js with your credentials.');
            return;
        }

        setIsUploading(true);

        try {
            let imageData = null;

            // Upload image if selected
            if (selectedImage) {
                toast.info('📤 Uploading image...');
                
                const uploadResult = await AppwriteStorageService.uploadFile(selectedImage);
                
                if (uploadResult.success) {
                    imageData = {
                        fileId: uploadResult.fileId,
                        url: uploadResult.url,
                        fileName: uploadResult.fileName,
                        size: uploadResult.size,
                    };
                    toast.success('✅ Image uploaded successfully!');
                } else {
                    toast.error(`Failed to upload image: ${uploadResult.error}`);
                    setIsUploading(false);
                    return;
                }
            }

            const transactionData = {
                ...formData,
                amount: getInputValue(formData.amount),
                // Only include cashAccountId if it's selected
                ...(formData.cashAccountId && { cashAccountId: formData.cashAccountId }),
                // Include image data if uploaded
                ...(imageData && { image: imageData })
            };

            if (transaction) {
                // If updating and old image exists but new image selected, delete old one
                if (transaction.image?.fileId && imageData && transaction.image.fileId !== imageData.fileId) {
                    await AppwriteStorageService.deleteFile(transaction.image.fileId);
                }
                StorageService.updateTransaction(transaction.id, transactionData);
                toast.success('Transaction updated successfully!');
            } else {
                StorageService.addTransaction(transactionData);
                toast.success('Transaction added successfully!');
            }

            onSave();
        } catch (error) {
            console.error('Error saving transaction:', error);
            toast.error('Failed to save transaction');
        } finally {
            setIsUploading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'amount') {
            const formattedValue = formatRupiahInput(value);
            setFormData(prev => ({
                ...prev,
                [name]: formattedValue
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    return (
        <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Description */}
                <Input
                    type="text"
                    name="description"
                    label="Description *"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter description"
                    icon={
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    }
                    required
                />

                {/* Amount */}
                <Input
                    type="text"
                    name="amount"
                    label="Amount *"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="Rp 0"
                    icon={
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    }
                    required
                />

                {/* Type */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Type *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <label className={`flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                            formData.type === 'income' 
                                ? 'border-green-500 bg-green-50' 
                                : 'border-gray-200 hover:border-green-300'
                        }`}>
                            <input
                                type="radio"
                                name="type"
                                value="income"
                                checked={formData.type === 'income'}
                                onChange={handleChange}
                                className="sr-only"
                            />
                            <div className="text-center">
                                <span className="text-2xl mb-1 block">📈</span>
                                <span className="text-green-600 font-semibold">Income</span>
                            </div>
                        </label>
                        <label className={`flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                            formData.type === 'expense' 
                                ? 'border-red-500 bg-red-50' 
                                : 'border-gray-200 hover:border-red-300'
                        }`}>
                            <input
                                type="radio"
                                name="type"
                                value="expense"
                                checked={formData.type === 'expense'}
                                onChange={handleChange}
                                className="sr-only"
                            />
                            <div className="text-center">
                                <span className="text-2xl mb-1 block">📉</span>
                                <span className="text-red-600 font-semibold">Expense</span>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Category */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                    </label>
                    <select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                        required
                    >
                        <option value="">Select a category</option>
                        {filteredCategories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.icon} {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Cash Account */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Cash Account (Optional)
                        </label>
                        {cashAccounts.length === 0 ? (
                            <Badge variant="warning" size="xs">
                                No accounts
                            </Badge>
                        ) : formData.cashAccountId && (
                            <Badge variant="info" size="xs">
                                {cashAccounts.find(acc => acc.id === formData.cashAccountId) && 
                                 formData.cashAccountId === StorageService.getDefaultCashAccount() && 
                                 '⭐ Default'}
                            </Badge>
                        )}
                    </div>
                    <select
                        name="cashAccountId"
                        value={formData.cashAccountId}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                    >
                        <option value="">💰 No specific account</option>
                        {cashAccounts.map(account => {
                            const isDefault = account.id === StorageService.getDefaultCashAccount();
                            return (
                                <option key={account.id} value={account.id}>
                                    {isDefault ? '⭐ ' : ''}{getAccountIcon(account.type)} {account.name}
                                </option>
                            );
                        })}
                    </select>
                    <p className="text-xs text-gray-500 mt-2">
                        {formData.cashAccountId 
                            ? '✅ Balance will be updated automatically'
                            : '💡 Set default in Cash section or select account above'}
                    </p>
                </div>

                {/* Receipt Image Upload (Optional) */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Receipt Image (Optional)
                        </label>
                        <Badge variant="info" size="xs">
                            📦 Auto-compress
                        </Badge>
                    </div>
                    <ImageUpload
                        onImageSelect={setSelectedImage}
                        initialImage={transaction?.image?.url}
                        disabled={isUploading}
                    />
                    {!AppwriteStorageService.isConfigured() && (
                        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-xs text-yellow-800">
                                ⚠️ <strong>Appwrite not configured.</strong> Please setup your credentials in{' '}
                                <code className="bg-yellow-100 px-1 rounded">src/lib/appwrite.js</code>
                            </p>
                        </div>
                    )}
                </div>

                {/* Date */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date *
                    </label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                        required
                    />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                    <Button
                        type="submit"
                        variant="primary"
                        fullWidth
                        loading={isUploading}
                        disabled={isUploading}
                    >
                        {isUploading 
                            ? 'Uploading...' 
                            : transaction ? 'Update Transaction' : 'Add Transaction'}
                    </Button>
                    <Button
                        type="button"
                        onClick={onCancel}
                        variant="secondary"
                        fullWidth
                        disabled={isUploading}
                    >
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default TransactionForm;
