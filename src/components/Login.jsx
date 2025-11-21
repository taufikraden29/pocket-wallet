import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthService } from '../lib/appwrite';
import { Button, Input, Card } from './ui';
import { useToast } from './ui';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const toast = useToast();

    // Auto-fill demo credentials
    const fillDemoCredentials = () => {
        setEmail(import.meta.env.VITE_LOCAL_EMAIL || 'demo@local.com');
        setPassword(import.meta.env.VITE_LOCAL_PASSWORD || 'demo123');
    };

    // Quick demo login
    const quickDemoLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const demoEmail = import.meta.env.VITE_LOCAL_EMAIL || 'demo@local.com';
            const demoPassword = import.meta.env.VITE_LOCAL_PASSWORD || 'demo123';

            const session = await AuthService.login({ email: demoEmail, password: demoPassword });
            if (session) {
                toast.success('Welcome back! 🎉');
                navigate('/dashboard');
            }
        } catch (err) {
            toast.error('Demo login failed. Please try manual login.');
            console.error('Demo login error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const session = await AuthService.login({ email, password });
            if (session) {
                toast.success('Login successful! 🎉');
                navigate('/dashboard');
            }
        } catch (err) {
            toast.error('Login failed. Please check your credentials.');
            console.error('Login error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 px-4 py-12 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
                <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: '2s' }}></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: '4s' }}></div>
            </div>

            <div className="max-w-md w-full space-y-8 relative z-10">
                {/* Logo/Brand Section */}
                <div className="text-center animate-slideUp">
                    <div className="mx-auto h-20 w-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform duration-300">
                        <svg className="h-10 w-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h1 className="mt-6 text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                        Welcome Back
                    </h1>
                    <p className="mt-3 text-base text-gray-600 font-medium">
                        Sign in to continue your financial journey 💰
                    </p>
                </div>

                {/* Login Form */}
                <Card variant="glass" padding="lg" className="animate-slideUp" style={{ animationDelay: '0.1s' }}>
                    <form className="space-y-6" onSubmit={handleLogin}>
                        {/* Email Input */}
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            label="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            icon={
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                                </svg>
                            }
                        />

                        {/* Password Input */}
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            label="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            icon={
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                </svg>
                            }
                        />

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <Link to="/forgot-password" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
                                    Forgot password?
                                </Link>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            disabled={loading}
                            loading={loading}
                            fullWidth
                            variant="primary"
                            size="lg"
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </Button>
                    </form>

                    {/* Demo Section */}
                    <div className="mt-6 pt-6 border-t border-gray-200/50">
                        <div className="text-center">
                            <p className="text-sm text-gray-600 font-medium mb-4">
                                🚀 Quick access for testing
                            </p>
                            <div className="space-y-3">
                                <Button
                                    onClick={fillDemoCredentials}
                                    type="button"
                                    variant="secondary"
                                    fullWidth
                                    size="md"
                                    icon={
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    }
                                >
                                    Fill Demo Credentials
                                </Button>
                                <Button
                                    onClick={quickDemoLogin}
                                    disabled={loading}
                                    type="button"
                                    variant="success"
                                    fullWidth
                                    size="md"
                                    icon={
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    }
                                >
                                    Quick Demo Login
                                </Button>
                            </div>
                            <p className="text-xs text-gray-500 mt-3">
                                Demo: {import.meta.env.VITE_LOCAL_EMAIL || 'demo@local.com'}
                            </p>
                        </div>
                    </div>

                    {/* Sign Up Link */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all">
                                Sign up now →
                            </Link>
                        </p>
                    </div>
                </Card>

                {/* Footer */}
                <div className="text-center text-sm text-gray-600 animate-slideUp" style={{ animationDelay: '0.2s' }}>
                    <p>✨ Powered by Tracker © 2024</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
