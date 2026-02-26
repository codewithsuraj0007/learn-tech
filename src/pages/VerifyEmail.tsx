import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Terminal, Loader2, AlertCircle, Mail, RotateCcw } from 'lucide-react';
import SkeuButton from '../components/ui/SkeuButton';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

const CODE_LENGTH = 6;

const VerifyEmail: React.FC = () => {
    const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [resendCooldown, setResendCooldown] = useState(0);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const navigate = useNavigate();
    const location = useLocation();
    const { refreshSession } = useAuth();
    const email = (location.state as { email?: string })?.email || '';

    /* No email → redirect to register */
    useEffect(() => {
        if (!email) {
            navigate('/register', { replace: true });
        }
    }, [email, navigate]);

    /* Resend cooldown timer */
    useEffect(() => {
        if (resendCooldown <= 0) return;
        const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
        return () => clearTimeout(timer);
    }, [resendCooldown]);

    /* Focus first input on mount */
    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    /* Handle input change */
    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return; // digits only

        const newCode = [...code];
        newCode[index] = value.slice(-1);
        setCode(newCode);

        /* Auto-advance to next input */
        if (value && index < CODE_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        /* Auto-submit when all digits entered */
        if (newCode.every(d => d !== '') && newCode.join('').length === CODE_LENGTH) {
            handleVerify(newCode.join(''));
        }
    };

    /* Handle backspace */
    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    /* Handle paste */
    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
        if (pasted.length === 0) return;

        const newCode = [...code];
        for (let i = 0; i < pasted.length; i++) {
            newCode[i] = pasted[i];
        }
        setCode(newCode);

        const nextEmpty = newCode.findIndex(d => d === '');
        inputRefs.current[nextEmpty >= 0 ? nextEmpty : CODE_LENGTH - 1]?.focus();

        if (pasted.length === CODE_LENGTH) {
            handleVerify(pasted);
        }
    };

    /* ── Verify OTP ── */
    const handleVerify = async (otp: string) => {
        setError(null);
        setLoading(true);

        try {
            const { data, error: verifyError } = await insforge.auth.verifyEmail({
                email,
                otp,
            });

            if (verifyError) {
                setError(verifyError.message || 'Invalid code. Please try again.');
                setCode(Array(CODE_LENGTH).fill(''));
                inputRefs.current[0]?.focus();
                return;
            }

            if (data?.accessToken) {
                await refreshSession();
                navigate('/dashboard', { replace: true });
            }
        } catch (err) {
            console.error('[VerifyEmail] Error:', err);
            setError('Verification failed. Please try again.');
            setCode(Array(CODE_LENGTH).fill(''));
            inputRefs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    /* ── Resend Code ── */
    const handleResend = async () => {
        if (resendCooldown > 0) return;
        setError(null);

        try {
            const { error: resendError } = await insforge.auth.resendVerificationEmail({ email });
            if (resendError) {
                setError(resendError.message || 'Failed to resend code.');
                return;
            }
            setResendCooldown(60);
        } catch (err) {
            console.error('[VerifyEmail] Resend error:', err);
            setError('Failed to resend code.');
        }
    };

    if (!email) return null;

    return (
        <div className="min-h-screen bg-lt-primary flex items-center justify-center px-6 relative">
            <div className="absolute inset-0 bg-dots opacity-20" />
            <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-lt-green/5 rounded-full blur-[120px] animate-pulse" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative w-full max-w-md"
            >
                {/* Logo */}
                <div className="flex items-center gap-2 mb-8 justify-center">
                    <div className="w-9 h-9 rounded-lg bg-lt-green/10 border border-lt-green/30 flex items-center justify-center">
                        <Terminal size={18} className="text-lt-green" />
                    </div>
                    <span className="font-heading text-base font-bold">Learn<span className="text-lt-green">Tec</span></span>
                </div>

                <div className="glass-card p-8 text-center">
                    <div className="w-14 h-14 rounded-lt-lg bg-lt-green/10 border border-lt-green/20 flex items-center justify-center mx-auto mb-4">
                        <Mail size={24} className="text-lt-green" />
                    </div>

                    <h2 className="text-xl font-heading font-bold mb-1">Verify Your Email</h2>
                    <p className="text-sm text-lt-text-muted mb-1">We sent a 6-digit code to</p>
                    <p className="text-sm text-lt-green font-code mb-6">{email}</p>

                    {/* Error */}
                    {error && (
                        <div className="flex items-center gap-2 p-3 mb-4 rounded-lt-md bg-lt-danger/10 border border-lt-danger/20 text-lt-danger text-sm text-left">
                            <AlertCircle size={16} className="flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Code input */}
                    <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
                        {code.map((digit, i) => (
                            <input
                                key={i}
                                ref={(el) => { inputRefs.current[i] = el; }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleChange(i, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(i, e)}
                                disabled={loading}
                                className="w-12 h-14 text-center text-xl font-heading font-bold bg-white/[0.03] border border-white/[0.08] rounded-lt-md text-lt-text focus:outline-none focus:border-lt-green/50 focus:shadow-glow transition-all duration-200 disabled:opacity-50"
                            />
                        ))}
                    </div>

                    {/* Verify button */}
                    <SkeuButton
                        variant="primary"
                        size="md"
                        className="w-full"
                        onClick={() => handleVerify(code.join(''))}
                        disabled={loading || code.some(d => d === '')}
                        icon={loading ? <Loader2 size={16} className="animate-spin" /> : undefined}
                    >
                        {loading ? 'Verifying...' : 'Verify Email'}
                    </SkeuButton>

                    {/* Resend */}
                    <div className="mt-4">
                        <button
                            onClick={handleResend}
                            disabled={resendCooldown > 0}
                            className="text-xs text-lt-text-muted hover:text-lt-green transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 mx-auto"
                        >
                            <RotateCcw size={12} />
                            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                        </button>
                    </div>

                    <p className="text-center text-xs text-lt-text-muted mt-6">
                        Wrong email?{' '}
                        <Link to="/register" className="text-lt-green hover:underline font-medium">Go back</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default VerifyEmail;
