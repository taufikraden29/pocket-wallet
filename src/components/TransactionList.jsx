import { useState, useEffect } from 'react';
import { StorageService } from '../lib/storage';
import { formatRupiah, getInputValue } from '../lib/currency';
import AppwriteStorageService from '../lib/appwriteStorage';
import { Modal } from './ui';

const TransactionList = ({ onEdit, onDelete }) => {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filter, setFilter] = useState('all');
    const [sortBy, setSortBy] = useState('date');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const loadedTransactions = StorageService.getTransactions();
        const loadedCategories = StorageService.getCategories();
        setTransactions(loadedTransactions);
        setCategories(loadedCategories);
    };

    const getCategoryById = (id) => {
        return categories.find(cat => cat.id === id);
    };

    const filteredTransactions = transactions
        .filter(transaction => {
            const matchesFilter = filter === 'all' || transaction.type === filter;
            const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesFilter && matchesSearch;
        })
        .sort((a, b) => {
            if (sortBy === 'date') {
                return new Date(b.date) - new Date(a.date);
            } else if (sortBy === 'amount') {
                return getInputValue(b.amount) - getInputValue(a.amount);
            } else if (sortBy === 'description') {
                return a.description.localeCompare(b.description);
            }
            return 0;
        });

    const formatCurrency = (amount) => {
        return formatRupiah(amount);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleDelete = async (transaction) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            try {
                // Delete image from Appwrite if exists
                if (transaction.image?.fileId && AppwriteStorageService.isConfigured()) {
                    await AppwriteStorageService.deleteFile(transaction.image.fileId);
                }
                
                StorageService.deleteTransaction(transaction.id);
                loadData();
                onDelete();
            } catch (error) {
                console.error('Error deleting transaction:', error);
                // Still delete the transaction even if image deletion fails
                StorageService.deleteTransaction(transaction.id);
                loadData();
                onDelete();
            }
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                <h3 className="text-xl font-bold text-gray-900">Recent Transactions</h3>

                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64"
                    />

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="all">All</option>
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                    </select>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="date">Sort by Date</option>
                        <option value="amount">Sort by Amount</option>
                        <option value="description">Sort by Description</option>
                    </select>
                </div>
            </div>

            {filteredTransactions.length === 0 ? (
                <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by adding your first transaction.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredTransactions.map((transaction) => {
                        const category = getCategoryById(transaction.categoryId);
                        return (
                            <div
                                key={transaction.id}
                                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center space-x-4 flex-1">
                                    <div
                                        className={`w-12 h-12 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${transaction.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                            }`}
                                    >
                                        {category?.icon || '📝'}
                                    </div>
                                    
                                    {/* Receipt Image Thumbnail */}
                                    {transaction.image && (
                                        <div className="flex-shrink-0">
                                            <button
                                                onClick={() => setSelectedImage(transaction.image)}
                                                className="relative group"
                                            >
                                                <img
                                                    src={AppwriteStorageService.getFilePreview(transaction.image.fileId, 80, 80)}
                                                    alt="Receipt"
                                                    className="w-12 h-12 object-cover rounded-lg border-2 border-gray-200 hover:border-indigo-400 transition-all cursor-pointer"
                                                />
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                                    </svg>
                                                </div>
                                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center text-xs text-white">
                                                    📸
                                                </span>
                                            </button>
                                        </div>
                                    )}
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-medium text-gray-900 truncate">{transaction.description}</h4>
                                            {transaction.image && (
                                                <span className="text-xs text-indigo-600 font-medium">📎</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {category?.name || 'Unknown Category'} • {formatDate(transaction.date)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    <span
                                        className={`text-lg font-semibold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                                            }`}
                                    >
                                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                                    </span>

                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => onEdit(transaction)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Edit transaction"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(transaction)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete transaction"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            
            {/* Image Lightbox Modal */}
            {selectedImage && (
                <Modal
                    isOpen={true}
                    onClose={() => setSelectedImage(null)}
                    title="Receipt Image"
                    size="large"
                >
                    <div className="space-y-4">
                        <div className="relative bg-gray-50 rounded-xl overflow-hidden">
                            <img
                                src={selectedImage.url}
                                alt="Receipt"
                                className="w-full h-auto max-h-[70vh] object-contain"
                            />
                        </div>
                        
                        <div className="flex items-center justify-between text-sm text-gray-600 p-4 bg-gray-50 rounded-lg">
                            <span>
                                📄 {selectedImage.fileName || 'Receipt Image'}
                            </span>
                            <span>
                                📦 {(selectedImage.size / 1024).toFixed(0)} KB
                            </span>
                        </div>
                        
                        <div className="flex gap-3">
                            <a
                                href={selectedImage.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors text-center font-medium"
                            >
                                🔗 Open in New Tab
                            </a>
                            <button
                                onClick={() => setSelectedImage(null)}
                                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default TransactionList;
