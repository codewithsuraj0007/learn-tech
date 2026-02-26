import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Terminal, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import NeonInput from '../components/ui/NeonInput';
import SkeuButton from '../components/ui/SkeuButton';
import { useAuth } from '../context/AuthProvider';
import { insforge } from '../lib/insforge';

const Register: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { isSignedIn, refreshSession, setSession } = useAuth();
    const navigate = useNavigate();

    /* If already signed in, go to dashboard */
    if (isSignedIn) {
        navigate('/dashboard', { replace: true });
        return null;
    }

    /* ── Password Strength ── */
    const strength = useMemo(() => {
        let score = 0;
        if (password.length >= 6) score++;
        if (password.length >= 10) score++;
        if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        return score;
    }, [password]);

    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'][strength];
    const strengthClass = strength <= 1 ? '' : strength <= 2 ? 'medium' : 'strong';

    /* ── Register ── */
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const { data, error: authError } = await insforge.auth.signUp({
                email,
                password,
                name,
            });

            if (authError) {
                setError(authError.message || 'Registration failed. Please try again.');
                return;
            }

            if (data?.requireEmailVerification) {
                /* Redirect to email verification page */
                navigate('/verify-email', { state: { email } });
            } else if (data?.accessToken && data?.user) {
                /* Direct sign in (verification disabled) */
                setSession({ user: data.user, accessToken: data.accessToken });
                navigate('/dashboard', { replace: true });
            }
        } catch (err) {
            console.error('[Register] Unexpected error:', err);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    /* ── OAuth ── */
    const handleOAuth = async (provider: 'google' | 'github') => {
        setError(null);
        try {
            await insforge.auth.signInWithOAuth({
                provider,
                redirectTo: `${window.location.origin}/dashboard`,
            });
        } catch (err) {
            console.error(`[Register] OAuth (${provider}) error:`, err);
            setError(`Failed to start ${provider} sign-up.`);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Left Panel: Branding ── */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <div className="absolute inset-0 bg-lt-secondary" />
                <div className="absolute inset-0 bg-grid opacity-30" />
                <div className="absolute inset-0 bg-gradient-to-tr from-lt-blue/5 via-transparent to-lt-green/5" />
                <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-lt-blue/5 rounded-full blur-[100px] animate-pulse" />

                <div className="relative z-10 flex flex-col justify-center px-16">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-lt-md bg-lt-green/10 border border-lt-green/30 flex items-center justify-center">
                                <Terminal size={20} className="text-lt-green" />
                            </div>
                            <div>
                                <span className="font-heading text-lg font-bold">Learn<span className="text-lt-green">Tec</span></span>
                                <span className="block text-[0.6rem] text-lt-text-muted tracking-[0.15em] uppercase font-heading -mt-0.5">Skill ERP</span>
                            </div>
                        </div>

                        <h2 className="text-3xl font-heading font-bold mb-4 leading-tight">
                            Start Your<br />
                            <span className="text-lt-green">Engineering Journey.</span>
                        </h2>
                        <p className="text-lt-text-secondary max-w-sm leading-relaxed">
                            Create your account and get access to structured courses, coding challenges, and AI-powered learning.
                        </p>

                        <div className="mt-8 space-y-3">
                            {[
                                'Access 500+ coding challenges',
                                'AI-powered doubt resolution',
                                'Professional certificates',
                                'Global leaderboard ranking',
                            ].map((item) => (
                                <div key={item} className="flex items-center gap-2 text-sm text-lt-text-secondary">
                                    <div className="w-1.5 h-1.5 rounded-full bg-lt-green" />
                                    {item}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ── Right Panel: Register Form ── */}
            <div className="flex-1 flex items-center justify-center px-6 py-12 bg-lt-primary relative">
                <div className="absolute inset-0 bg-dots opacity-20" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative w-full max-w-md"
                >
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
                        <div className="w-9 h-9 rounded-lg bg-lt-green/10 border border-lt-green/30 flex items-center justify-center">
                            <Terminal size={18} className="text-lt-green" />
                        </div>
                        <span className="font-heading text-base font-bold">Learn<span className="text-lt-green">Tec</span></span>
                    </div>

                    <div className="glass-card p-8">
                        <h2 className="text-xl font-heading font-bold mb-1">Create Account</h2>
                        <p className="text-sm text-lt-text-muted mb-6">Register to begin your skill engineering journey.</p>

                        {/* Error */}
                        {error && (
                            <div className="flex items-center gap-2 p-3 mb-4 rounded-lt-md bg-lt-danger/10 border border-lt-danger/20 text-lt-danger text-sm">
                                <AlertCircle size={16} className="flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleRegister} className="space-y-5">
                            <NeonInput
                                label="Full Name"
                                icon={User}
                                type="text"
                                placeholder="Suraj Prajapati"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />

                            <NeonInput
                                label="Email"
                                icon={Mail}
                                type="email"
                                placeholder="engineer@learntech.dev"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <div className="relative">
                                <NeonInput
                                    label="Password"
                                    icon={Lock}
                                    type={showPass ? 'text' : 'password'}
                                    placeholder="Min. 6 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute right-3 top-[38px] text-lt-text-muted hover:text-lt-green transition-colors"
                                >
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>

                                {/* Password strength meter */}
                                {password.length > 0 && (
                                    <div className="mt-2">
                                        <div className="strength-meter">
                                            {[1, 2, 3, 4, 5].map((i) => (
                                                <div
                                                    key={i}
                                                    className={`strength-meter-bar ${i <= strength ? `active ${strengthClass}` : ''}`}
                                                />
                                            ))}
                                        </div>
                                        <p className={`text-xs mt-1 font-medium ${strength <= 1 ? 'text-lt-danger' : strength <= 2 ? 'text-lt-warning' : 'text-lt-green'}`}>
                                            {strengthLabel}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <SkeuButton
                                variant="primary"
                                size="md"
                                className="w-full"
                                icon={loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                                disabled={loading}
                            >
                                {loading ? 'Creating Account...' : 'Create Account'}
                            </SkeuButton>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-3 my-6">
                            <div className="flex-1 h-px bg-white/[0.06]" />
                            <span className="text-xs text-lt-text-muted">or sign up with</span>
                            <div className="flex-1 h-px bg-white/[0.06]" />
                        </div>

                        {/* Social logins */}
                        <div className="grid grid-cols-2 gap-3">
                            <SkeuButton variant="ghost" size="sm" className="w-full" onClick={() => handleOAuth('google')} disabled={loading}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                                Google
                            </SkeuButton>
                            <SkeuButton variant="ghost" size="sm" className="w-full" onClick={() => handleOAuth('github')} disabled={loading}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" fill="#F1F5F9" /></svg>
                                GitHub
                            </SkeuButton>
                        </div>

                        <p className="text-center text-xs text-lt-text-muted mt-6">
                            Already have an account?{' '}
                            <Link to="/login" className="text-lt-green hover:underline font-medium">Sign in</Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
