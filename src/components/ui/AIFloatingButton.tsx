import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Loader2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../../lib/insforge';

const QUICK_ACTIONS = [
    { label: 'Ask a question', action: 'chat' },
    { label: 'Open AI Assistant', action: 'navigate' },
];

const AIFloatingButton: React.FC = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [reply, setReply] = useState('');
    const [loading, setLoading] = useState(false);

    const handleQuickChat = async () => {
        if (!input.trim() || loading) return;
        setLoading(true);
        setReply('');
        try {
            const response = await insforge.ai.chat.completions.create({
                model: 'openai/gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are LearnTech AI, a helpful coding assistant. Keep answers very brief (2-3 sentences max).' },
                    { role: 'user', content: input },
                ],
            });
            setReply(response.choices?.[0]?.message?.content || 'No response received.');
            setInput('');
        } catch {
            setReply('Sorry, something went wrong. Try the full AI Assistant for better results.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating Button */}
            <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 1 }}
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-lt-green to-emerald-400 flex items-center justify-center shadow-lg hover:shadow-glow transition-all duration-300 group"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                            <X size={22} className="text-black" />
                        </motion.div>
                    ) : (
                        <motion.div key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                            <Bot size={22} className="text-black" />
                        </motion.div>
                    )}
                </AnimatePresence>
                {/* Pulse ring */}
                {!isOpen && (
                    <span className="absolute inset-0 rounded-full bg-lt-green/30 animate-ping" style={{ animationDuration: '3s' }} />
                )}
            </motion.button>

            {/* Popup Chat */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        className="fixed bottom-24 right-6 z-50 w-80 sm:w-96"
                    >
                        <div className="glass-card !p-0 overflow-hidden border border-white/[0.08] shadow-xl">
                            {/* Header */}
                            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lt-green to-emerald-400 flex items-center justify-center">
                                    <Sparkles size={14} className="text-black" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-heading font-bold">LearnTech AI</p>
                                    <p className="text-xs text-lt-green">Online</p>
                                </div>
                                <button
                                    onClick={() => navigate('/dashboard/ai-assistant')}
                                    className="text-xs font-heading text-lt-text-muted hover:text-lt-green transition-colors px-2 py-1 rounded border border-white/[0.06] hover:border-lt-green/20"
                                >
                                    Full View →
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-4 space-y-3 max-h-72 overflow-y-auto">
                                {!reply && !loading && (
                                    <p className="text-xs text-lt-text-muted text-center py-2">
                                        Ask a quick question or open the full AI Assistant for complex conversations.
                                    </p>
                                )}

                                {reply && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-white/[0.02] border border-white/[0.04] rounded-lt-md p-3"
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <Bot size={12} className="text-lt-green" />
                                            <span className="text-xs font-heading font-bold text-lt-green">AI Response</span>
                                        </div>
                                        <p className="text-xs text-lt-text-secondary leading-relaxed">{reply}</p>
                                    </motion.div>
                                )}

                                {loading && (
                                    <div className="flex items-center justify-center gap-2 py-4">
                                        <Loader2 size={14} className="animate-spin text-lt-green" />
                                        <span className="text-xs text-lt-text-muted">Thinking...</span>
                                    </div>
                                )}
                            </div>

                            {/* Input */}
                            <div className="px-4 py-3 border-t border-white/[0.06]">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleQuickChat()}
                                        placeholder="Quick question..."
                                        className="flex-1 bg-white/[0.03] border border-white/[0.06] rounded-lt-md px-3 py-2 text-xs text-lt-text placeholder:text-lt-text-muted outline-none focus:border-lt-green/30 transition-all font-code"
                                    />
                                    <button
                                        onClick={handleQuickChat}
                                        disabled={!input.trim() || loading}
                                        className="w-8 h-8 rounded-lt-md bg-lt-green/10 border border-lt-green/20 flex items-center justify-center text-lt-green disabled:opacity-40 hover:bg-lt-green/20 transition-all"
                                    >
                                        {loading ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AIFloatingButton;
