import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BrainCircuit,
    Mic,
    Video,
    Play,
    StopCircle,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    MessageSquare,
    Trophy,
    History
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import { insforge } from '../lib/insforge';

const INTERVIEW_TYPES = [
    { id: 'technical', title: 'Technical Round', icon: BrainCircuit, desc: 'DSA, System Design, and Problem Solving' },
    { id: 'behavioral', title: 'Behavioral Round', icon: MessageSquare, desc: 'Soft skills, leadership, and conflict resolution' },
    { id: 'mixed', title: 'Mixed Mock', icon: Trophy, desc: 'Full experience with multiple categories' },
];

const InterviewSimulator: React.FC = () => {
    const [started, setStarted] = useState(false);
    const [roundType, setRoundType] = useState<string | null>(null);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-heading font-bold mb-1">
                        AI <span className="text-lt-green">Interview Simulator</span>
                        <div className="inline-block px-2 py-0.5 ml-2 rounded bg-lt-green/10 border border-lt-green/20 text-[10px] text-lt-green uppercase tracking-wider font-bold">
                            Engine 2
                        </div>
                    </h1>
                    <p className="text-sm text-lt-text-secondary">AI-powered mock interviews with real-time feedback and readiness scoring.</p>
                </div>
                <SkeuButton variant="ghost" size="sm" icon={<History size={14} />}>
                    Interview History
                </SkeuButton>
            </div>

            {!started ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {INTERVIEW_TYPES.map((type) => (
                        <motion.div
                            key={type.id}
                            whileHover={{ y: -5 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                        >
                            <GlassCard className="h-full flex flex-col p-6 text-center group cursor-pointer border-lt-green/0 hover:border-lt-green/20 transition-all duration-300">
                                <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4 group-hover:shadow-glow group-hover:text-lt-green transition-all">
                                    <type.icon size={32} />
                                </div>
                                <h3 className="text-lg font-heading font-bold mb-2">{type.title}</h3>
                                <p className="text-xs text-lt-text-secondary mb-6 flex-1">{type.desc}</p>
                                <SkeuButton
                                    className="w-full"
                                    onClick={() => {
                                        setRoundType(type.id);
                                        setStarted(true);
                                    }}
                                    icon={<Play size={14} />}
                                >
                                    Start Session
                                </SkeuButton>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Video/Audio Area */}
                    <div className="lg:col-span-2 space-y-4">
                        <GlassCard className="aspect-video relative overflow-hidden bg-black/40 flex items-center justify-center border-lt-green/20">
                            <div className="absolute top-4 left-4 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                <span className="text-[10px] font-bold text-white uppercase tracking-widest bg-black/50 px-2 py-1 rounded">Live AI Feedback Active</span>
                            </div>
                            <Video size={48} className="text-lt-text-muted opacity-20" />
                            <div className="absolute bottom-8 flex items-center gap-4">
                                <SkeuButton variant="danger" icon={<StopCircle size={16} />} onClick={() => setStarted(false)}>
                                    End Session
                                </SkeuButton>
                                <div className="p-3 rounded-full bg-lt-green/20 border border-lt-green/30 text-lt-green animate-pulse">
                                    <Mic size={24} />
                                </div>
                            </div>
                        </GlassCard>

                        {/* Speech-to-Text / Chat Preview */}
                        <GlassCard className="h-48 overflow-y-auto">
                            <div className="space-y-4">
                                <div className="flex gap-3">
                                    <div className="w-6 h-6 rounded bg-lt-green/10 flex items-center justify-center flex-shrink-0">
                                        <BrainCircuit size={12} className="text-lt-green" />
                                    </div>
                                    <p className="text-sm text-lt-text-secondary leading-relaxed italic">
                                        "Let's start with a technical question. Can you explain the difference between a Process and a Thread in the context of operating systems?"
                                    </p>
                                </div>
                                <div className="flex gap-3 justify-end">
                                    <p className="text-sm text-lt-text bg-white/[0.03] px-3 py-2 rounded-lt-md border border-white/[0.06]">
                                        Wait for user input...
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    </div>

                    {/* AI Analysis Sidebar */}
                    <div className="space-y-4">
                        <GlassCard className="p-5">
                            <h3 className="text-sm font-heading font-bold mb-4 flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-lt-green" />
                                Real-time Insights
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Technical Accuracy', score: 85, color: 'bg-lt-green' },
                                    { label: 'Communication clarity', score: 70, color: 'bg-lt-blue' },
                                    { label: 'Response Confidence', score: 92, color: 'bg-lt-purple' },
                                ].map((metric, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between text-[10px] uppercase font-bold text-lt-text-muted mb-1.5">
                                            <span>{metric.label}</span>
                                            <span>{metric.score}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden">
                                            <div className={`h-full ${metric.color} shadow-glow`} style={{ width: `${metric.score}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        <GlassCard className="p-5 border-lt-warning/20 bg-lt-warning/5">
                            <div className="flex items-start gap-3">
                                <AlertCircle size={18} className="text-lt-warning shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-xs font-bold text-lt-warning mb-1">AI Suggestion</h4>
                                    <p className="text-[11px] text-lt-text-secondary leading-normal">
                                        Your last answer was strong on concepts but lacks a concrete code example. AI recommends adding one.
                                    </p>
                                </div>
                            </div>
                        </GlassCard>

                        <SkeuButton variant="primary" className="w-full h-12" icon={<ArrowRight size={16} />}>
                            Submit Final Answer
                        </SkeuButton>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InterviewSimulator;
