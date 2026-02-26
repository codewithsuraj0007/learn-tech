import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useNotification, type ToastType } from '../../context/NotificationContext';

const iconMap: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle2 size={18} />,
    error: <XCircle size={18} />,
    info: <Info size={18} />,
};

const colorMap: Record<ToastType, { border: string; bg: string; text: string; icon: string }> = {
    success: {
        border: 'border-lt-green/30',
        bg: 'bg-lt-green/[0.06]',
        text: 'text-lt-green',
        icon: 'text-lt-green',
    },
    error: {
        border: 'border-lt-danger/30',
        bg: 'bg-lt-danger/[0.06]',
        text: 'text-lt-danger',
        icon: 'text-lt-danger',
    },
    info: {
        border: 'border-lt-blue/30',
        bg: 'bg-lt-blue/[0.06]',
        text: 'text-lt-blue',
        icon: 'text-lt-blue',
    },
};

const ToastContainer: React.FC = () => {
    const { toasts, removeToast } = useNotification();

    return (
        <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
            <AnimatePresence mode="popLayout">
                {toasts.map((toast) => {
                    const colors = colorMap[toast.type];
                    return (
                        <motion.div
                            key={toast.id}
                            layout
                            initial={{ opacity: 0, x: 80, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 80, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-lt-md border backdrop-blur-xl ${colors.border} ${colors.bg}`}
                            style={{ background: 'rgba(10, 15, 20, 0.85)' }}
                        >
                            <span className={`mt-0.5 flex-shrink-0 ${colors.icon}`}>
                                {iconMap[toast.type]}
                            </span>
                            <p className="text-sm text-lt-text flex-1 leading-snug font-body">
                                {toast.message}
                            </p>
                            <button
                                onClick={() => removeToast(toast.id)}
                                className="flex-shrink-0 mt-0.5 text-lt-text-muted hover:text-lt-text transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default ToastContainer;
