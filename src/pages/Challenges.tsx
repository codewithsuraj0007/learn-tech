import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Play, Send, ChevronDown, AlertCircle, CheckCircle2, Clock, Zap, Inbox, Loader2, RotateCcw } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import SkeuButton from '../components/ui/SkeuButton';
import { useAuth } from '../context/AuthProvider';
import { insforge, nativeFetch, nativeInvoke } from '../lib/insforge';

/* ── Types ── */
interface Challenge {
    id: string;
    title: string;
    description: string | null;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    category: string;
    starter_code: string;
    languages: string[];
    constraints: string | null;
    examples: string | null;
    xp_reward: number;
    expires_at?: string;
    skills?: string[];
    evaluation_rules?: any;
    submission_type?: string;
}

type ResultStatus = 'idle' | 'running' | 'success' | 'error';

interface RunResult {
    status: ResultStatus;
    output: string;
    time?: string;
    evaluation?: {
        score: number;
        feedback: string;
        missing_features: string[];
        optimizations: string[];
        skill_gap_analysis: Record<string, string>;
        time_complexity?: string;
        space_complexity?: string;
        constraints_analysis?: string;
    };
}

const LANGUAGES = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
];

const difficultyColor: Record<string, 'green' | 'warning' | 'danger'> = {
    Easy: 'green',
    Medium: 'warning',
    Hard: 'danger',
};

/* ── Skeleton ── */
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`animate-pulse bg-white/[0.04] rounded-lt-md ${className}`} />
);

const Challenges: React.FC = () => {
    const { user } = useAuth();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<Challenge | null>(null);
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [showLangMenu, setShowLangMenu] = useState(false);
    const [result, setResult] = useState<RunResult>({ status: 'idle', output: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchChallenges = async () => {
            setLoading(true);
            try {
                const { data, error } = await insforge.database
                    .from('challenges')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (!error && data) {
                    setChallenges(data as Challenge[]);
                }
            } catch (err) {
                console.error('[Challenges] Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchChallenges();
    }, []);

    const selectChallenge = (challenge: Challenge) => {
        setSelected(challenge);
        setCode(challenge.starter_code || `// Write your ${language} solution here\n`);
        setResult({ status: 'idle', output: '' });
    };

    const handleRun = async () => {
        setResult({ status: 'running', output: 'Running code...' });
        await new Promise((r) => setTimeout(r, 1500));
        setResult({
            status: 'success',
            output: '✓ Code executed successfully (Simulated).\n\nIn production, this would run in a secure sandbox. Click "Submit" for AI Evaluation.',
            time: '0.8s',
        });
    };

    const handleSubmit = async () => {
        if (!user || !selected || submitting) return;
        setSubmitting(true);
        setResult({ status: 'running', output: 'Initiating AI Evaluation...' });

        try {
            // 1. Create a submission record using Native InsForge API (Avoids /rest/v1 mismatch)
            const subData = {
                user_id: user.id,
                challenge_id: selected.id,
                content: code,
                status: 'evaluating',
                version: 1
            };

            const subResp = await nativeFetch('/records/submissions', {
                method: 'POST',
                headers: { 'Prefer': 'return=representation' },
                body: JSON.stringify([subData]) // InsForge expects array
            });

            if (!subResp.ok) {
                const errText = await subResp.text();
                throw new Error(`Failed to save submission: ${errText}`);
            }

            const subResult = await subResp.json();
            const submission = subResult[0];

            if (!submission?.id) throw new Error('Failed to retrieve submission ID');

            setResult({ status: 'running', output: 'AI is analyzing your code structure and logic...' });

            // 2. Invoke AI Evaluator Edge Function using nativeInvoke
            const evalResp = await nativeInvoke('lvee-ai-evaluator', {
                body: { submission_id: submission.id }
            });

            if (!evalResp.ok) {
                const errText = await evalResp.text();
                throw new Error(`AI Evaluation Failed: ${errText}`);
            }

            const evalResult = await evalResp.json();

            const { evaluation, badgeAwarded } = evalResult;

            setResult({
                status: evaluation.score >= 70 ? 'success' : 'error',
                output: badgeAwarded
                    ? `🎉 AMAZING! You Scored ${evaluation.score}% and EARNED a new Badge!\n\n${evaluation.feedback}`
                    : evaluation.feedback,
                evaluation: evaluation,
                time: '1.2s'
            });

        } catch (err: any) {
            console.error('[Challenges] Submit error:', err);
            const msg = err?.message || (typeof err === 'object' ? JSON.stringify(err) : String(err)) || 'Unknown error';
            setResult({ status: 'error', output: `Evaluation failed: ${msg}` });
        } finally {
            setSubmitting(false);
        }
    };

    const currentLangLabel = LANGUAGES.find((l) => l.value === language)?.label || language;

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <h1 className="text-2xl font-heading font-bold mb-1">
                    Coding <span className="text-lt-green">Challenges</span>
                </h1>
                <p className="text-sm text-lt-text-secondary">Sharpen your skills with real-world coding problems</p>
            </motion.div>

            <AnimatePresence mode="wait">
                {selected ? (
                    <motion.div
                        key="editor"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4"
                    >
                        <button
                            onClick={() => { setSelected(null); setResult({ status: 'idle', output: '' }); }}
                            className="text-sm text-lt-text-muted hover:text-lt-green transition-colors font-heading"
                        >
                            ← Back to challenges
                        </button>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" style={{ minHeight: '70vh' }}>
                            {/* Problem Panel */}
                            <GlassCard className="!p-0 overflow-hidden flex flex-col" hoverGlow={false}>
                                <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-heading text-sm font-bold">{selected.title}</h3>
                                        <GlowBadge variant={difficultyColor[selected.difficulty]}>{selected.difficulty}</GlowBadge>
                                    </div>
                                    <GlowBadge variant="green"><Zap size={10} /> {selected.xp_reward} XP</GlowBadge>
                                </div>
                                <div className="p-5 flex-1 overflow-y-auto space-y-4">
                                    <div>
                                        <h4 className="text-xs font-heading font-bold text-lt-text-muted uppercase tracking-wider mb-2">Description</h4>
                                        <p className="text-sm text-lt-text-secondary leading-relaxed">
                                            {selected.description || 'Solve the problem using your preferred programming language.'}
                                        </p>
                                    </div>
                                    {selected.examples && (
                                        <div>
                                            <h4 className="text-xs font-heading font-bold text-lt-text-muted uppercase tracking-wider mb-2">Examples</h4>
                                            <pre className="text-xs font-code bg-black/30 p-3 rounded-lt-md text-lt-text-secondary overflow-x-auto whitespace-pre-wrap">{selected.examples}</pre>
                                        </div>
                                    )}
                                    {selected.constraints && (
                                        <div>
                                            <h4 className="text-xs font-heading font-bold text-lt-text-muted uppercase tracking-wider mb-2">Constraints</h4>
                                            <pre className="text-xs font-code bg-black/30 p-3 rounded-lt-md text-lt-text-secondary overflow-x-auto whitespace-pre-wrap">{selected.constraints}</pre>
                                        </div>
                                    )}
                                    <div className="flex flex-wrap gap-1.5 pt-2">
                                        <span className="text-xs text-lt-text-muted font-heading">Category:</span>
                                        <span className="px-2 py-0.5 text-xs bg-white/[0.03] border border-white/[0.06] rounded-full text-lt-text-muted font-code">{selected.category}</span>
                                    </div>
                                </div>
                            </GlassCard>

                            {/* Code Editor + Results */}
                            <div className="flex flex-col gap-4">
                                <GlassCard className="!p-0 overflow-hidden flex-1 flex flex-col" hoverGlow={false}>
                                    <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex gap-1.5">
                                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                                            </div>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setShowLangMenu(!showLangMenu)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-heading font-semibold bg-white/[0.03] border border-white/[0.06] rounded-lt-md text-lt-text-secondary hover:text-lt-green hover:border-lt-green/20 transition-all"
                                                >
                                                    <Code2 size={12} />
                                                    {currentLangLabel}
                                                    <ChevronDown size={10} />
                                                </button>
                                                {showLangMenu && (
                                                    <div className="absolute top-full left-0 mt-1 w-40 bg-lt-secondary border border-white/[0.08] rounded-lt-md shadow-lg z-50 py-1">
                                                        {LANGUAGES.map((lang) => (
                                                            <button
                                                                key={lang.value}
                                                                onClick={() => { setLanguage(lang.value); setShowLangMenu(false); }}
                                                                className={`w-full text-left px-3 py-2 text-xs font-heading transition-colors ${language === lang.value ? 'text-lt-green bg-lt-green/5' : 'text-lt-text-secondary hover:text-lt-text hover:bg-white/[0.03]'}`}
                                                            >
                                                                {lang.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <button onClick={() => setCode(selected.starter_code || `// Write your ${language} solution here\n`)} className="p-1.5 text-lt-text-muted hover:text-lt-warning transition-colors" title="Reset code">
                                            <RotateCcw size={14} />
                                        </button>
                                    </div>

                                    <div className="flex-1 relative" style={{ minHeight: 300 }}>
                                        <div className="absolute left-0 top-0 bottom-0 w-10 bg-white/[0.01] border-r border-white/[0.04] flex flex-col items-center pt-3 text-xs text-lt-text-muted font-code select-none">
                                            {code.split('\n').map((_, i) => (
                                                <div key={i} className="h-[21px] flex items-center">{i + 1}</div>
                                            ))}
                                        </div>
                                        <textarea
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            className="w-full h-full bg-transparent text-sm text-lt-text font-code p-3 pl-12 resize-none outline-none leading-[21px]"
                                            spellCheck={false}
                                            placeholder="Write your solution here..."
                                        />
                                    </div>

                                    <div className="px-4 py-3 border-t border-white/[0.06] flex items-center justify-between">
                                        <span className="text-xs text-lt-text-muted font-code">{code.split('\n').length} lines</span>
                                        <div className="flex gap-2">
                                            <SkeuButton variant="ghost" size="sm" onClick={handleRun} disabled={result.status === 'running'} icon={result.status === 'running' ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}>
                                                Run
                                            </SkeuButton>
                                            <SkeuButton variant="primary" size="sm" onClick={handleSubmit} disabled={submitting || result.status === 'running'} icon={submitting ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}>
                                                Submit
                                            </SkeuButton>
                                        </div>
                                    </div>
                                </GlassCard>

                                <AnimatePresence>
                                    {result.status !== 'idle' && (
                                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                            <GlassCard className="!p-4" hoverGlow={false}>
                                                <div className="flex items-center gap-2 mb-2">
                                                    {result.status === 'running' && <Loader2 size={14} className="text-lt-blue animate-spin" />}
                                                    {result.status === 'success' && <CheckCircle2 size={14} className="text-lt-green" />}
                                                    {result.status === 'error' && <AlertCircle size={14} className="text-lt-danger" />}
                                                    <span className="text-xs font-heading font-bold uppercase tracking-wider">
                                                        {result.status === 'running' ? 'Executing...' : result.status === 'success' ? 'Success' : 'Evaluation Failed'}
                                                    </span>
                                                    {result.evaluation && (
                                                        <div className="ml-auto flex gap-2">
                                                            <GlowBadge variant={result.evaluation.score >= 95 ? 'green' : result.evaluation.score >= 85 ? 'blue' : result.evaluation.score >= 70 ? 'warning' : 'danger'}>
                                                                Score: {result.evaluation.score}%
                                                            </GlowBadge>
                                                        </div>
                                                    )}
                                                    {result.time && !result.evaluation && <span className="text-xs text-lt-text-muted ml-auto flex items-center gap-1"><Clock size={10} />{result.time}</span>}
                                                </div>
                                                <pre className="text-xs font-code text-lt-text-secondary whitespace-pre-wrap mb-4">{result.output}</pre>

                                                {result.evaluation && (
                                                    <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                                                        {result.evaluation.missing_features.length > 0 && (
                                                            <div>
                                                                <h5 className="text-[10px] font-heading font-bold text-lt-danger uppercase tracking-wider mb-2">Missing Features</h5>
                                                                <ul className="text-xs text-lt-text-secondary space-y-1">
                                                                    {result.evaluation.missing_features.map((f, i) => (
                                                                        <li key={i} className="flex items-start gap-2">
                                                                            <span className="text-lt-danger">•</span> {f}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                        {result.evaluation.optimizations.length > 0 && (
                                                            <div>
                                                                <h5 className="text-[10px] font-heading font-bold text-lt-blue uppercase tracking-wider mb-2">Optimizations</h5>
                                                                <ul className="text-xs text-lt-text-secondary space-y-1">
                                                                    {result.evaluation.optimizations.map((o, i) => (
                                                                        <li key={i} className="flex items-start gap-2">
                                                                            <span className="text-lt-blue">→</span> {o}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                        {Object.keys(result.evaluation.skill_gap_analysis).length > 0 && (
                                                            <div>
                                                                <h5 className="text-[10px] font-heading font-bold text-lt-warning uppercase tracking-wider mb-2">Skill Gap Analysis</h5>
                                                                <div className="grid grid-cols-1 gap-2">
                                                                    {Object.entries(result.evaluation.skill_gap_analysis).map(([skill, gap], i) => (
                                                                        <div key={i} className="flex flex-col gap-1 p-2 bg-white/[0.02] border border-white/[0.04] rounded-lt-md">
                                                                            <span className="text-[10px] font-bold text-lt-text">{skill}</span>
                                                                            <span className="text-[10px] text-lt-text-muted">{gap}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {(result.evaluation.time_complexity || result.evaluation.space_complexity) && (
                                                            <div className="p-3 bg-lt-blue/5 border border-lt-blue/20 rounded-lt-lg">
                                                                <h5 className="text-[10px] font-heading font-bold text-lt-blue uppercase tracking-wider mb-3 flex items-center gap-2">
                                                                    <Zap size={10} /> Complexity & Performance
                                                                </h5>
                                                                <div className="grid grid-cols-2 gap-4 mb-3">
                                                                    <div>
                                                                        <p className="text-[9px] text-lt-text-muted uppercase font-bold mb-1">Time Complexity</p>
                                                                        <p className="text-xs font-code text-lt-blue">{result.evaluation.time_complexity || 'N/A'}</p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-[9px] text-lt-text-muted uppercase font-bold mb-1">Space Complexity</p>
                                                                        <p className="text-xs font-code text-lt-blue">{result.evaluation.space_complexity || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                                {result.evaluation.constraints_analysis && (
                                                                    <div className="pt-2 border-t border-white/[0.06]">
                                                                        <p className="text-[9px] text-lt-text-muted uppercase font-bold mb-1">Constraints Check</p>
                                                                        <p className="text-[10px] text-lt-text-secondary leading-relaxed">{result.evaluation.constraints_analysis}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </GlassCard>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {loading ? (
                            <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                                <div className="p-5 space-y-3">
                                    {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="w-full h-14" />)}
                                </div>
                            </GlassCard>
                        ) : challenges.length === 0 ? (
                            <GlassCard className="!p-0" hoverGlow={false}>
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
                                        <Inbox size={20} />
                                    </div>
                                    <p className="text-sm font-medium mb-1">No challenges available</p>
                                    <p className="text-xs text-lt-text-muted max-w-xs">Coding challenges will appear here once they are published.</p>
                                </div>
                            </GlassCard>
                        ) : (
                            <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                                <div className="px-5 py-4 border-b border-white/[0.06]">
                                    <h3 className="font-heading text-sm font-bold flex items-center gap-2"><Code2 size={16} className="text-lt-green" /> All Challenges</h3>
                                </div>
                                <div className="divide-y divide-white/[0.04]">
                                    {challenges.map((challenge, i) => (
                                        <motion.div
                                            key={challenge.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            onClick={() => selectChallenge(challenge)}
                                            className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] cursor-pointer transition-colors group"
                                        >
                                            <div className="w-10 h-10 rounded-lt-md bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-lt-text-muted group-hover:text-lt-green group-hover:border-lt-green/20 transition-all">
                                                <Code2 size={16} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold truncate group-hover:text-lt-green transition-colors">{challenge.title}</p>
                                                <p className="text-xs text-lt-text-muted truncate">{challenge.category}</p>
                                            </div>
                                            <GlowBadge variant={difficultyColor[challenge.difficulty]}>{challenge.difficulty}</GlowBadge>
                                            <span className="text-xs text-lt-text-muted font-heading flex items-center gap-1"><Zap size={10} className="text-lt-green" /> {challenge.xp_reward} XP</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </GlassCard>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Challenges;
