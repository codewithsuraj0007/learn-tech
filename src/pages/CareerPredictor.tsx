import React from 'react';
import { motion } from 'framer-motion';
import {
    Zap,
    ShieldCheck,
    TrendingUp,
    Globe,
    Award,
    BarChart3,
    Compass,
    Sparkles,
    CheckCircle2
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import { useUserProfile } from '../hooks/useUserProfile';

const CareerPredictor: React.FC = () => {
    const { profile } = useUserProfile();

    const tiers = [
        { name: 'Tier 3 / Service', salary: '₹3.5L - ₹6L', requirement: 0 },
        { name: 'Tier 2 / Product', salary: '₹8L - ₹15L', requirement: 1000 },
        { name: 'Tier 1 / MAANG+', salary: '₹20L - ₹45L', requirement: 3000 },
        { name: 'Unicorn / Quant', salary: '₹50L - ₹1.2Cr', requirement: 5000 },
    ];

    const currentXP = profile?.xp || 0;
    const currentTier = tiers.find((t, i) => i === tiers.length - 1 || currentXP < tiers[i + 1].requirement) || tiers[0];
    const nextTier = tiers[tiers.indexOf(currentTier) + 1] || null;
    const progressToNext = nextTier ? (currentXP / nextTier.requirement) * 100 : 100;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-heading font-bold mb-1">
                        AI <span className="text-lt-purple">Career Predictor</span>
                        <div className="inline-block px-2 py-0.5 ml-2 rounded bg-lt-purple/10 border border-lt-purple/20 text-[10px] text-lt-purple uppercase tracking-wider font-bold">
                            2050 Ready
                        </div>
                    </h1>
                    <p className="text-sm text-lt-text-secondary">Predicting your growth trajectory using multidimensional neural analysis.</p>
                </div>
                <SkeuButton variant="ghost" size="sm" icon={<ShieldCheck size={14} />}>
                    Verified Skill Passport
                </SkeuButton>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Prediction Main Card */}
                <GlassCard className="lg:col-span-2 relative overflow-hidden border-lt-purple/20 bg-lt-purple/[0.02]">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-lt-purple/5 rounded-full blur-[80px] -mr-32 -mt-32" />
                    <div className="relative z-10 p-4">
                        <div className="flex flex-col md:flex-row gap-8 items-center">
                            <div className="text-center md:text-left flex-1">
                                <span className="text-[10px] font-bold text-lt-purple uppercase tracking-widest mb-2 block">Current Trajectory</span>
                                <h2 className="text-3xl font-heading font-bold mb-2">You are <span className="text-lt-purple">{currentTier.name}</span> Ready</h2>
                                <p className="text-lt-text-secondary text-sm mb-6">Based on your current XP ({currentXP}), interview scores, and hackathon wins.</p>

                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between text-xs font-bold mb-1">
                                        <span className="text-lt-text-muted">ROAD TO {nextTier?.name?.toUpperCase() || 'MAX'}</span>
                                        <span className="text-lt-purple">{Math.round(progressToNext)}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05]">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progressToNext}%` }}
                                            className="h-full bg-lt-purple shadow-glow"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/[0.03] border border-white/[0.06] p-4 rounded-lt-md">
                                        <p className="text-[10px] text-lt-text-muted uppercase font-bold mb-1">Estimated Bracket</p>
                                        <p className="text-lg font-heading font-bold text-lt-green">{currentTier.salary}</p>
                                    </div>
                                    <div className="bg-white/[0.03] border border-white/[0.06] p-4 rounded-lt-md">
                                        <p className="text-[10px] text-lt-text-muted uppercase font-bold mb-1">Growth Index</p>
                                        <p className="text-lg font-heading font-bold text-lt-blue">+45% <span className="text-xs text-lt-text-muted">YoY</span></p>
                                    </div>
                                </div>
                            </div>

                            <div className="w-48 h-48 relative flex items-center justify-center">
                                <Compass size={120} className="text-lt-purple opacity-20 animate-spin-slow" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Sparkles size={40} className="text-lt-purple animate-pulse" />
                                </div>
                            </div>
                        </div>
                    </div>
                </GlassCard>

                {/* Global Ranking Card */}
                <GlassCard className="p-6">
                    <h3 className="text-sm font-heading font-bold mb-6 flex items-center gap-2">
                        <Globe size={16} className="text-lt-blue" />
                        Global Talent Ranking
                    </h3>
                    <div className="space-y-6">
                        <div className="text-center pb-4 border-b border-white/[0.06]">
                            <p className="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-lt-blue to-lt-purple">#1,280</p>
                            <p className="text-[10px] text-lt-text-muted uppercase font-bold tracking-tighter">Top 2% Globally</p>
                        </div>

                        <div className="space-y-4">
                            {[
                                { label: 'Interview Skills', score: 78, color: 'bg-lt-green' },
                                { label: 'Code Quality', score: 92, color: 'bg-lt-blue' },
                                { label: 'Hackathon Mastery', score: 64, color: 'bg-lt-purple' },
                            ].map((stat, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-[10px] uppercase font-bold text-lt-text-muted mb-1.5">
                                        <span>{stat.label}</span>
                                        <span>{stat.score}</span>
                                    </div>
                                    <div className="h-1 w-full bg-white/[0.03] rounded-full overflow-hidden">
                                        <div className={`h-full ${stat.color}`} style={{ width: `${stat.score}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <SkeuButton variant="ghost" className="w-full text-xs" icon={<TrendingUp size={14} />}>
                            View Analysis Report
                        </SkeuButton>
                    </div>
                </GlassCard>
            </div>

            {/* Skill Passport Section */}
            <div>
                <h3 className="text-lg font-heading font-bold mb-6 flex items-center gap-2">
                    <CheckCircle2 size={20} className="text-lt-green" />
                    Verified Skill Passport
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Cloud Architecture', provider: 'AWS Certified', verified: true },
                        { label: 'Advanced Data Structures', provider: 'LearnTech Proficient', verified: true },
                        { label: 'Fullstack Systems', provider: 'Industry Meta-Verified', verified: false },
                        { label: 'AI Prompt Engineering', provider: 'OpenAI Partnered', verified: true },
                    ].map((cert, i) => (
                        <GlassCard key={i} className={`p-4 ${cert.verified ? 'border-lt-green/20' : 'opacity-60'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <Award size={24} className={cert.verified ? 'text-lt-green' : 'text-lt-text-muted'} />
                                {cert.verified && (
                                    <div className="px-1.5 py-0.5 rounded-full bg-lt-green/10 border border-lt-green/20">
                                        <CheckCircle2 size={10} className="text-lt-green" />
                                    </div>
                                )}
                            </div>
                            <h4 className="text-xs font-bold text-lt-text mb-1">{cert.label}</h4>
                            <p className="text-[10px] text-lt-text-muted mb-4">{cert.provider}</p>
                            <SkeuButton variant="ghost" size="sm" className="w-full text-[9px] h-7" disabled={!cert.verified}>
                                {cert.verified ? 'View Credential' : 'Course In Progress'}
                            </SkeuButton>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CareerPredictor;
