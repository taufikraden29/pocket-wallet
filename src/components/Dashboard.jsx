import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../lib/appwrite';
import { StorageService } from '../lib/storage';
import { Button, Card, Modal, LoadingSkeleton } from './ui';
import { useToast } from './ui';
import TransactionForm from './TransactionForm';
import TransactionList from './TransactionList';
import SummaryDashboard from './SummaryDashboard';
import BudgetManager from './BudgetManager';
import CategoryManager from './CategoryManager';
import CashManager from './CashManager';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showTransactionForm, setShowTransactionForm] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const toast = useToast();

    useEffect(() => {
        checkUser();
        StorageService.initializeData();
    }, []);

    const checkUser = async () => {
        try {
            const currentUser = await AuthService.getCurrentUser();
            if (currentUser) {
                setUser(currentUser);
            } else {
                navigate('/login');
            }
        } catch (error) {
            console.error('Error checking user:', error);
            navigate('/login');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await AuthService.logout();
            toast.success('Logged out successfully!');
            navigate('/login');
        } catch (error) {
            toast.error('Failed to logout');
            console.error('Error logging out:', error);
        }
    };

    const handleAddTransaction = () => {
        setEditingTransaction(null);
        setShowTransactionForm(true);
    };

    const handleEditTransaction = (transaction) => {
        setEditingTransaction(transaction);
        setShowTransactionForm(true);
    };

    const handleSaveTransaction = () => {
        setShowTransactionForm(false);
        setEditingTransaction(null);
    };

    const handleCancelTransaction = () => {
        setShowTransactionForm(false);
        setEditingTransaction(null);
    };

    const handleDeleteTransaction = () => {
        // Refresh data after delete
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'transactions', label: 'Transactions', icon: '💰' },
        { id: 'budgets', label: 'Budgets', icon: '🎯' },
        { id: 'categories', label: 'Categories', icon: '🏷️' },
        { id: 'cash', label: 'Cash', icon: '💵' },
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="text-center">
                    <div className="relative">
                        <div className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl">💰</span>
                        </div>
                    </div>
                    <p className="mt-6 text-lg font-medium text-gray-700 animate-pulse">Loading your financial dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
            {/* Header */}
            <header className="glass-effect sticky top-0 z-40 border-b border-white/30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div className="flex items-center space-x-3">
                            <div className="h-12 w-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="hidden sm:block">
                                <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                                    Tracker
                                </h1>
                                <p className="text-xs text-gray-600">Financial Management</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                            <div className="hidden md:block text-right">
                                <p className="text-sm font-semibold text-gray-900">Welcome back! 👋</p>
                                <p className="text-xs text-gray-600">{user?.email}</p>
                            </div>
                            {AuthService.isDemoMode() && (
                                <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 border border-amber-200">
                                    🎯 Demo Mode
                                </span>
                            )}
                            <Button
                                onClick={handleLogout}
                                variant="danger"
                                size="sm"
                            >
                                Logout
                            </Button>
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="md:hidden p-2 rounded-xl hover:bg-white/50 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    {/* Transaction Form Modal */}
                    <Modal
                        isOpen={showTransactionForm}
                        onClose={handleCancelTransaction}
                        title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
                        size="md"
                    >
                        <div className="p-6">
                            <TransactionForm
                                transaction={editingTransaction}
                                onSave={handleSaveTransaction}
                                onCancel={handleCancelTransaction}
                            />
                        </div>
                    </Modal>

                    {/* Tab Navigation */}
                    <Card variant="glass" padding="none" className="mb-6 overflow-hidden">
                        <nav className="hidden md:flex border-b border-gray-200/50" aria-label="Tabs">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 py-4 px-4 font-semibold text-sm transition-all duration-200 border-b-2 ${
                                        activeTab === tab.id
                                            ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                                            : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50/50'
                                    }`}
                                >
                                    <span className="mr-2">{tab.icon}</span>
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                        
                        {/* Mobile Tab Navigation */}
                        <div className="md:hidden p-4">
                            <select
                                value={activeTab}
                                onChange={(e) => setActiveTab(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            >
                                {tabs.map((tab) => (
                                    <option key={tab.id} value={tab.id}>
                                        {tab.icon} {tab.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Card>

                    {/* Quick Actions */}
                    <Card variant="glass" padding="md" className="mb-6 animate-slideUp">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <span>⚡</span> Quick Actions
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">Add transactions and manage your finances</p>
                            </div>
                            <Button
                                onClick={handleAddTransaction}
                                variant="primary"
                                size="md"
                                icon={
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                }
                            >
                                Add Transaction
                            </Button>
                        </div>
                    </Card>

                    {/* Tab Content */}
                    {activeTab === 'overview' && (
                        <SummaryDashboard />
                    )}

                    {activeTab === 'transactions' && (
                        <TransactionList
                            onEdit={handleEditTransaction}
                            onDelete={handleDeleteTransaction}
                        />
                    )}

                    {activeTab === 'budgets' && (
                        <BudgetManager />
                    )}

                    {activeTab === 'categories' && (
                        <CategoryManager />
                    )}

                    {activeTab === 'cash' && (
                        <CashManager />
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
