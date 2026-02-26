import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, CheckCircle, Circle, Lock, Play, Send, Award, FileText, ChevronRight, Loader2, Sparkles, Building2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import SkeuButton from '../components/ui/SkeuButton';
import { useAuth } from '../context/AuthProvider';
import { insforge } from '../lib/insforge';

interface Internship {
    id: string;
    title: string;
    overview: string;
    skill_map: Record<string, number>;
    milestones: string[];
    certification_level: string;
    tasks?: Task[];
}

interface Task {
    id: string;
    title: string;
    description: string;
    order: number;
    evaluation_rules: any;
    xp_reward: number;
    status: 'locked' | 'available' | 'completed';
}

const InternshipSimulator: React.FC = () => {
    const { user } = useAuth();
    const [internships, setInternships] = useState<Internship[]>([]);
    const [selected, setSelected] = useState<Internship | null>(null);
    const [currentTask, setCurrentTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [code, setCode] = useState('');
    const [evalResult, setEvalResult] = useState<any>(null);

    useEffect(() => {
        const fetchInternships = async () => {
            setLoading(true);
            try {
                const { data, error } = await insforge.database
                    .from('internships')
                    .select('*, tasks:internship_tasks(*)');

                if (data) {
                    setInternships(data.map(i => ({
                        ...i,
                        tasks: i.tasks.sort((a: any, b: any) => a.order - b.order)
                    })));
                }
            } catch (err) {
                console.error('Failed to fetch internships:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchInternships();
    }, []);

    const startInternship = (internship: Internship) => {
        setSelected(internship);
        // Find first available task
        const firstTask = internship.tasks?.[0];
        if (firstTask) setCurrentTask(firstTask);
    };

    const handleSubmit = async () => {
        if (!user || !currentTask || submitting) return;
        setSubmitting(true);
        setEvalResult(null);

        try {
            // 1. Create submission
            const { data: submission, error: subError } = await insforge.database
                .from('submissions')
                .insert([{
                    user_id: user.id,
                    internship_task_id: currentTask.id,
                    content: code,
                    status: 'evaluating',
                    version: 1
                }])
                .select()
                .single();

            if (subError) throw subError;

            // 2. Invoke AI Evaluator
            const { data, error: evalError } = await insforge.functions.invoke('lvee-ai-evaluator', {
                body: { submission_id: submission.id }
            });

            if (evalError) throw evalError;

            setEvalResult(data.evaluation);

            if (data.evaluation.score >= 70) {
                // Unlock next task or mark as completed
                // In production, we'd refetch or update local state
            }
        } catch (err) {
            console.error('Submission error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="animate-spin text-lt-green" /></div>;

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-heading font-bold mb-1 flex items-center gap-2">
                    Virtual <span className="text-lt-green">Internships</span>
                    <Sparkles size={18} className="text-lt-warning" />
                </h1>
                <p className="text-sm text-lt-text-secondary">Simulate real-world engineering roles and earn certificates.</p>
            </motion.div>

            {!selected ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {internships.map((internship) => (
                        <GlassCard key={internship.id} className="group hover:border-lt-green/20 transition-all flex flex-col">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-lt-md bg-lt-green/5 border border-lt-green/10 flex items-center justify-center text-lt-green">
                                    <Building2 size={20} />
                                </div>
                                <div>
                                    <h3 className="font-heading font-bold">{internship.title}</h3>
                                    <p className="text-[10px] text-lt-text-muted uppercase tracking-wider">{internship.certification_level} Level</p>
                                </div>
                            </div>
                            <p className="text-sm text-lt-text-secondary line-clamp-3 mb-6 flex-1">{internship.overview}</p>
                            <div className="space-y-2 mb-6">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-lt-text-muted">Skills:</span>
                                    <div className="flex gap-1">
                                        {Object.keys(internship.skill_map).slice(0, 3).map(skill => (
                                            <span key={skill} className="px-1.5 py-0.5 rounded-full bg-white/[0.03] text-[9px] border border-white/[0.06]">{skill}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-lt-text-muted">Milestones:</span>
                                    <span className="font-bold text-lt-green">{internship.tasks?.length || 0} Tasks</span>
                                </div>
                            </div>
                            <SkeuButton variant="primary" onClick={() => startInternship(internship)}>
                                Start Simulation
                            </SkeuButton>
                        </GlassCard>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Sidebar: Progress */}
                    <div className="lg:col-span-3 space-y-4">
                        <GlassCard className="!p-0 overflow-hidden">
                            <div className="px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                                <h3 className="text-xs font-heading font-bold text-lt-text uppercase tracking-widest">Roadmap</h3>
                            </div>
                            <div className="p-4 space-y-4">
                                {selected.tasks?.map((task, idx) => (
                                    <div
                                        key={task.id}
                                        className={`flex items-start gap-3 cursor-pointer group transition-all ${currentTask?.id === task.id ? 'opacity-100' : 'opacity-60'}`}
                                        onClick={() => setCurrentTask(task)}
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${currentTask?.id === task.id ? 'border-lt-green bg-lt-green/10 text-lt-green' : 'border-white/10 text-lt-text-muted'}`}>
                                                {idx + 1}
                                            </div>
                                            {idx < selected.tasks!.length - 1 && <div className="w-px h-8 bg-white/10 my-1" />}
                                        </div>
                                        <div className="pt-0.5">
                                            <p className={`text-xs font-bold leading-none ${currentTask?.id === task.id ? 'text-lt-green' : 'text-lt-text'}`}>{task.title}</p>
                                            <p className="text-[10px] text-lt-text-muted mt-1">{task.xp_reward} XP</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                        <SkeuButton variant="ghost" onClick={() => setSelected(null)}>Exit Simulator</SkeuButton>
                    </div>

                    {/* Main Content: Task Details & Workspace */}
                    <div className="lg:col-span-9 space-y-6">
                        {currentTask && (
                            <div className="space-y-6">
                                <GlassCard>
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-xl font-heading font-bold">{currentTask.title}</h2>
                                        <GlowBadge variant="green">+{currentTask.xp_reward} XP</GlowBadge>
                                    </div>
                                    <div className="prose prose-invert prose-sm max-w-none text-lt-text-secondary mb-6">
                                        {currentTask.description}
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-4 border-t border-white/[0.06]">
                                        <span className="text-[10px] uppercase font-bold text-lt-text-muted">Guidelines:</span>
                                        <span className="text-[10px] text-lt-text">Professional Grade</span>
                                        <span className="text-lt-text-muted">•</span>
                                        <span className="text-[10px] text-lt-text">AI Evaluated</span>
                                    </div>
                                </GlassCard>

                                <GlassCard className="!p-0 overflow-hidden">
                                    <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-lt-blue" />
                                            <span className="text-xs font-heading font-bold uppercase tracking-wider">Solution Workspace</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <SkeuButton size="sm" variant="primary" onClick={handleSubmit} disabled={submitting} icon={submitting ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}>
                                                Submit Task
                                            </SkeuButton>
                                        </div>
                                    </div>
                                    <textarea
                                        className="w-full h-64 bg-transparent p-6 text-sm font-code outline-none resize-none border-none text-lt-text-secondary"
                                        placeholder="// Enter your solution code, API design, or analysis summary here..."
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                    />
                                </GlassCard>

                                {evalResult && (
                                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                                        <GlassCard className={`border-2 ${evalResult.score >= 70 ? 'border-lt-green/30' : 'border-lt-danger/30'}`}>
                                            <div className="flex items-center gap-2 mb-4">
                                                <Award className={evalResult.score >= 70 ? 'text-lt-green' : 'text-lt-danger'} />
                                                <h3 className="font-heading font-bold">Performance Report</h3>
                                                <div className="ml-auto text-xl font-bold">{evalResult.score}%</div>
                                            </div>
                                            <p className="text-sm text-lt-text-secondary mb-6 italic">"{evalResult.feedback}"</p>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {evalResult.missing_features.length > 0 && (
                                                    <div className="p-3 rounded-lt-md bg-lt-danger/5 border border-lt-danger/10">
                                                        <h4 className="text-[10px] font-bold text-lt-danger uppercase mb-2">Development Gaps</h4>
                                                        <ul className="text-xs space-y-1">
                                                            {evalResult.missing_features.map((f: string, i: number) => <li key={i}>• {f}</li>)}
                                                        </ul>
                                                    </div>
                                                )}
                                                {evalResult.optimizations.length > 0 && (
                                                    <div className="p-3 rounded-lt-md bg-lt-blue/5 border border-lt-blue/10">
                                                        <h4 className="text-[10px] font-bold text-lt-blue uppercase mb-2">Refactoring Advice</h4>
                                                        <ul className="text-xs space-y-1">
                                                            {evalResult.optimizations.map((o: string, i: number) => <li key={i}>• {o}</li>)}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </GlassCard>
                                    </motion.div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default InternshipSimulator;
