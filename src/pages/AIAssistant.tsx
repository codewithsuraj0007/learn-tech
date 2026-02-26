import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, User, Loader2, Code2, Copy, Check, Sparkles, Trash2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import { useAuth } from '../context/AuthProvider';
import { insforge } from '../lib/insforge';

/* ── Types ── */
interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

const QUICK_PROMPTS = [
    'Explain React hooks with examples',
    'How do I optimize database queries?',
    'Write a binary search algorithm',
    'Explain the SOLID principles',
    'Help me debug a memory leak',
    'What is the difference between REST and GraphQL?',
];

const AIAssistant: React.FC = () => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const sendMessage = async (text?: string) => {
        const content = text || input.trim();
        if (!content || isStreaming) return;

        const userMsg: Message = {
            id: crypto.randomUUID(),
            role: 'user',
            content,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setIsStreaming(true);

        const assistantMsgId = crypto.randomUUID();
        setMessages((prev) => [
            ...prev,
            { id: assistantMsgId, role: 'assistant', content: '', timestamp: new Date() },
        ]);

        try {
            const conversationContext = messages.slice(-6).map((m) => ({
                role: m.role as 'user' | 'assistant',
                content: m.content,
            }));

            const response = await insforge.ai.chat.completions.create({
                model: 'openai/gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: `You are LearnTech AI, an intelligent coding assistant built into the LearnTech ERP platform. You help students with:
- Explaining programming concepts clearly with examples
- Debugging code issues
- Writing algorithms and data structures
- Answering computer science questions
- Providing best practices and design patterns

Keep responses clear, concise, and educational. Use code blocks with language specification when showing code. Format responses in markdown.`,
                    },
                    ...conversationContext,
                    { role: 'user', content },
                ],
                stream: true,
            });

            let accumulated = '';
            for await (const chunk of response) {
                const delta = chunk.choices?.[0]?.delta?.content || '';
                accumulated += delta;
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === assistantMsgId ? { ...m, content: accumulated } : m
                    )
                );
            }
        } catch (err) {
            console.error('[AI Assistant] Error:', err);
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === assistantMsgId
                        ? { ...m, content: 'Sorry, I encountered an error. Please try again.' }
                        : m
                )
            );
        } finally {
            setIsStreaming(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const clearChat = () => {
        setMessages([]);
    };

    /* ── Render markdown-like code blocks ── */
    const renderContent = (content: string, msgId: string) => {
        const parts = content.split(/(```[\s\S]*?```)/g);
        return parts.map((part, i) => {
            if (part.startsWith('```')) {
                const lines = part.slice(3, -3).split('\n');
                const lang = lines[0]?.trim() || '';
                const code = lines.slice(1).join('\n');
                const blockId = `${msgId}-${i}`;

                return (
                    <div key={i} className="my-3 rounded-lt-md overflow-hidden border border-white/[0.06]">
                        <div className="flex items-center justify-between px-3 py-2 bg-white/[0.02] border-b border-white/[0.04]">
                            <span className="text-xs text-lt-text-muted font-code flex items-center gap-1.5">
                                <Code2 size={12} /> {lang || 'code'}
                            </span>
                            <button
                                onClick={() => copyToClipboard(code, blockId)}
                                className="text-xs text-lt-text-muted hover:text-lt-green transition-colors flex items-center gap-1"
                            >
                                {copiedId === blockId ? <Check size={12} /> : <Copy size={12} />}
                                {copiedId === blockId ? 'Copied' : 'Copy'}
                            </button>
                        </div>
                        <pre className="p-3 text-xs font-code text-lt-text-secondary overflow-x-auto leading-relaxed bg-black/20">
                            {code}
                        </pre>
                    </div>
                );
            }

            /* Handle inline formatting */
            const formatted = part
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-white/[0.04] rounded text-lt-green text-xs font-code">$1</code>')
                .replace(/^### (.+)$/gm, '<h3 class="text-sm font-heading font-bold mt-3 mb-1">$1</h3>')
                .replace(/^## (.+)$/gm, '<h2 class="text-base font-heading font-bold mt-3 mb-1">$1</h2>')
                .replace(/^- (.+)$/gm, '<li class="ml-4 text-sm">• $1</li>')
                .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 text-sm list-decimal">$1</li>');

            return (
                <span
                    key={i}
                    className="text-sm leading-relaxed whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{ __html: formatted }}
                />
            );
        });
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center justify-between mb-4"
            >
                <div>
                    <h1 className="text-2xl font-heading font-bold mb-1">
                        AI <span className="text-lt-green">Assistant</span>
                    </h1>
                    <p className="text-sm text-lt-text-secondary">Your intelligent coding companion powered by AI</p>
                </div>
                {messages.length > 0 && (
                    <SkeuButton variant="ghost" size="sm" onClick={clearChat} icon={<Trash2 size={12} />}>
                        Clear
                    </SkeuButton>
                )}
            </motion.div>

            {/* Chat Container */}
            <GlassCard className="!p-0 flex-1 flex flex-col overflow-hidden" hoverGlow={false}>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 ? (
                        /* Welcome State */
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                className="mb-6"
                            >
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-lt-green to-emerald-400 flex items-center justify-center shadow-glow mx-auto">
                                    <Sparkles size={28} className="text-black" />
                                </div>
                            </motion.div>
                            <h3 className="text-lg font-heading font-bold mb-2">
                                How can I help you today?
                            </h3>
                            <p className="text-sm text-lt-text-secondary mb-6 max-w-md">
                                Ask me anything about coding, algorithms, debugging, or computer science concepts. I'm here to help you learn and grow.
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
                                {QUICK_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        onClick={() => sendMessage(prompt)}
                                        className="text-left px-4 py-3 text-xs bg-white/[0.02] border border-white/[0.06] rounded-lt-md text-lt-text-secondary hover:text-lt-green hover:border-lt-green/20 hover:bg-lt-green/[0.02] transition-all duration-200 font-code"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            <AnimatePresence initial={false}>
                                {messages.map((msg) => (
                                    <motion.div
                                        key={msg.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
                                    >
                                        {msg.role === 'assistant' && (
                                            <div className="w-8 h-8 rounded-lg bg-lt-green/10 border border-lt-green/20 flex items-center justify-center flex-shrink-0 mt-1">
                                                <Bot size={14} className="text-lt-green" />
                                            </div>
                                        )}
                                        <div
                                            className={`max-w-[80%] rounded-lt-md px-4 py-3 ${msg.role === 'user'
                                                ? 'bg-lt-green/10 border border-lt-green/20 text-lt-text'
                                                : 'bg-white/[0.02] border border-white/[0.04] text-lt-text-secondary'
                                                }`}
                                        >
                                            {msg.role === 'user' ? (
                                                <p className="text-sm">{msg.content}</p>
                                            ) : msg.content ? (
                                                <div>{renderContent(msg.content, msg.id)}</div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-xs text-lt-text-muted">
                                                    <Loader2 size={12} className="animate-spin" />
                                                    Thinking...
                                                </div>
                                            )}
                                        </div>
                                        {msg.role === 'user' && (
                                            <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center flex-shrink-0 mt-1">
                                                <User size={14} className="text-lt-text-muted" />
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </div>

                {/* Input Area */}
                <div className="px-4 py-3 border-t border-white/[0.06]">
                    <div className="flex gap-2 items-end">
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything..."
                            rows={1}
                            className="flex-1 bg-white/[0.03] border border-white/[0.06] rounded-lt-md px-4 py-3 text-sm text-lt-text placeholder:text-lt-text-muted resize-none outline-none focus:border-lt-green/30 focus:shadow-glow transition-all duration-200 font-code max-h-32"
                            style={{ minHeight: '44px' }}
                            onInput={(e) => {
                                const target = e.target as HTMLTextAreaElement;
                                target.style.height = 'auto';
                                target.style.height = Math.min(target.scrollHeight, 128) + 'px';
                            }}
                        />
                        <SkeuButton
                            variant="primary"
                            size="md"
                            onClick={() => sendMessage()}
                            disabled={!input.trim() || isStreaming}
                            icon={isStreaming ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        >
                            Send
                        </SkeuButton>
                    </div>
                    <p className="text-xs text-lt-text-muted mt-2 text-center">
                        LearnTech AI can make mistakes. Verify important information.
                    </p>
                </div>
            </GlassCard>
        </div>
    );
};

export default AIAssistant;
