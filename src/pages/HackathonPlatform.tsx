import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Users, Calendar, Rocket, Code2, Link2, Timer, Award, ChevronRight, Loader2, UserPlus } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

interface Hackathon {
    id: string;
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    prizes: { rank: number; reward: string }[];
    status: 'upcoming' | 'active' | 'ended';
}

const HackathonPlatform: React.FC = () => {
    const { user } = useAuth();
    const [hackathons, setHackathons] = useState<Hackathon[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedHackathon, setSelectedHackathon] = useState<Hackathon | null>(null);
    const [view, setView] = useState<'details' | 'teams' | 'leaderboard'>('details');
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        const fetchHackathons = async () => {
            try {
                const { data, error } = await insforge.database
                    .from('hackathons')
                    .select('*')
                    .order('start_date', { ascending: true });
                if (data) setHackathons(data as Hackathon[]);
            } catch (err) {
                console.error('Failed to fetch hackathons:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchHackathons();
    }, []);

    const activeHackathons = hackathons.filter(h => h.status === 'active');
    const upcomingHackathons = hackathons.filter(h => h.status === 'upcoming');

    const handleJoin = async (hackathon: Hackathon) => {
        if (!user) return;
        setJoining(true);
        try {
            // Check if team exists or user is registered
            // For now, simplify to just selecting it
            setSelectedHackathon(hackathon);
            setView('details');
        } finally {
            setJoining(false);
        }
    };

    if (selectedHackathon) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <button onClick={() => setSelectedHackathon(null)} className="text-sm text-lt-text-muted hover:text-lt-green transition-colors">
                        ← All Hackathons
                    </button>
                    <div className="flex gap-2">
                        <SkeuButton variant={view === 'details' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('details')}>Details</SkeuButton>
                        <SkeuButton variant={view === 'teams' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('teams')}>Teams</SkeuButton>
                        <SkeuButton variant={view === 'leaderboard' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('leaderboard')}>Leaderboard</SkeuButton>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {view === 'details' && (
                        <motion.div key="details" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                            <GlassCard className="!p-8">
                                <h2 className="text-2xl font-heading font-bold mb-4">{selectedHackathon.title}</h2>
                                <p className="text-lt-text-secondary mb-8">{selectedHackathon.description}</p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="p-4 rounded-lt-md bg-white/[0.03] border border-white/[0.06]">
                                        <Timer size={16} className="text-lt-green mb-2" />
                                        <p className="text-[10px] uppercase font-bold text-lt-text-muted">Status</p>
                                        <p className="text-sm font-bold text-lt-green uppercase">Live Now</p>
                                    </div>
                                    <div className="p-4 rounded-lt-md bg-white/[0.03] border border-white/[0.06]">
                                        <Users size={16} className="text-lt-blue mb-2" />
                                        <p className="text-[10px] uppercase font-bold text-lt-text-muted">Participants</p>
                                        <p className="text-sm font-bold">1,240 Engineers</p>
                                    </div>
                                    <div className="p-4 rounded-lt-md bg-white/[0.03] border border-white/[0.06]">
                                        <Award size={16} className="text-lt-warning mb-2" />
                                        <p className="text-[10px] uppercase font-bold text-lt-text-muted">Prize Pool</p>
                                        <p className="text-sm font-bold text-lt-warning">$5,000 USD</p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <h3 className="text-lg font-heading font-bold mb-4">Submission Guide</h3>
                                <div className="space-y-4">
                                    <div className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lt-green/10 flex items-center justify-center shrink-0">1</div>
                                        <p className="text-sm text-lt-text-secondary">Register your team early and define your project scope.</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lt-blue/10 flex items-center justify-center shrink-0">2</div>
                                        <p className="text-sm text-lt-text-secondary">Build using our recommended stack (React, Next.js, InsForge).</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lt-purple/10 flex items-center justify-center shrink-0">3</div>
                                        <p className="text-sm text-lt-text-secondary">Submit your GitHub Repo and Demo URL for AI Evaluation.</p>
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    )}

                    {view === 'teams' && (
                        <motion.div key="teams" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-heading font-bold">Manage Teams</h3>
                                <SkeuButton variant="primary" size="sm" icon={<UserPlus size={14} />}>Create Team</SkeuButton>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                    <GlassCard key={i} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lt-md bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                                                <Rocket size={18} className="text-lt-text-muted group-hover:text-lt-green transition-colors" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold">Team Alpha {i}</p>
                                                <p className="text-xs text-lt-text-muted">3 Members • Project: AI ERP</p>
                                            </div>
                                        </div>
                                        <SkeuButton variant="ghost" size="sm">Request to Join</SkeuButton>
                                    </GlassCard>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {view === 'leaderboard' && (
                        <motion.div key="leaderboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <GlassCard className="!p-0 overflow-hidden">
                                <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between bg-white/[0.02]">
                                    <h3 className="text-xs font-heading font-bold text-lt-text uppercase tracking-widest flex items-center gap-2">
                                        <Trophy size={14} className="text-lt-warning" />
                                        Hackathon Leaderboard
                                    </h3>
                                    <span className="text-[10px] text-lt-text-muted">Updated real-time</span>
                                </div>
                                <div className="divide-y divide-white/[0.04]">
                                    {[
                                        { rank: 1, team: 'Code Wizards', score: 98, xp: 500 },
                                        { rank: 2, team: 'Neural Knights', score: 95, xp: 400 },
                                        { rank: 3, team: 'Agentic Architects', score: 92, xp: 300 },
                                        { rank: 4, team: 'Byte Benders', score: 88, xp: 200 },
                                    ].map((entry) => (
                                        <div key={entry.rank} className="flex items-center gap-4 px-6 py-4 hover:bg-white/[0.01] transition-colors">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${entry.rank === 1 ? 'bg-lt-warning text-black' : 'bg-white/5 text-lt-text-muted'}`}>
                                                {entry.rank}
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-bold">{entry.team}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-lt-green">{entry.score}%</p>
                                                <p className="text-[10px] text-lt-text-muted">+{entry.xp} XP</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </GlassCard>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-heading font-bold mb-1 flex items-center gap-2">
                        Global <span className="text-lt-green">Hackathon Arena</span>
                        <div className="px-2 py-0.5 rounded bg-lt-green/10 border border-lt-green/20 text-[10px] text-lt-green uppercase tracking-wider font-bold">
                            Engine 3
                        </div>
                    </h1>
                    <p className="text-sm text-lt-text-secondary">Collaborate, innovate, and win premium rewards in our global developer challenges.</p>
                </div>
                <div className="flex items-center gap-3">
                    <SkeuButton variant="ghost" icon={<Users size={14} />}>My Teams</SkeuButton>
                    <SkeuButton variant="primary" icon={<Code2 size={14} />}>Host Hackathon</SkeuButton>
                </div>
            </div>

            {/* Featured / Active Hackathon */}
            {activeHackathons.length > 0 ? (
                <div className="relative">
                    <div className="absolute -top-3 left-6 z-10">
                        <div className="px-3 py-1 rounded bg-lt-danger border border-lt-danger/30 text-[10px] font-bold text-white uppercase tracking-widest shadow-glow flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            Live Now
                        </div>
                    </div>
                    <GlassCard className="!p-8 border-lt-green/30 bg-lt-green/[0.02] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-lt-green/5 rounded-full blur-[80px] -mr-32 -mt-32" />
                        <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-center">
                            <div className="flex-1 text-center lg:text-left">
                                <h2 className="text-3xl font-heading font-bold mb-4">{activeHackathons[0].title}</h2>
                                <p className="text-lt-text-secondary mb-6 max-w-2xl">{activeHackathons[0].description}</p>
                                <div className="flex flex-wrap justify-center lg:justify-start gap-6 mb-8 text-sm">
                                    <div className="flex items-center gap-2 text-lt-green">
                                        <Timer size={18} />
                                        <span className="font-code">Ends in: 02d 14h 30m</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-lt-blue">
                                        <Trophy size={18} />
                                        <span className="font-code">Prize Pool: $5,000</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-lt-purple">
                                        <Users size={18} />
                                        <span className="font-code">850 participants</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-center lg:justify-start gap-4">
                                    <SkeuButton variant="primary" size="lg" onClick={() => handleJoin(activeHackathons[0])} disabled={joining} icon={joining ? <Loader2 className="animate-spin" size={18} /> : <Rocket size={18} />}>Join Now</SkeuButton>
                                    <SkeuButton variant="ghost" size="lg" icon={<Link2 size={18} />}>Event Docs</SkeuButton>
                                </div>
                            </div>
                            <div className="w-full lg:w-1/3 aspect-square max-w-[280px] bg-white/[0.03] border border-white/[0.06] rounded-lt-xl flex items-center justify-center relative overflow-hidden group">
                                <Trophy size={100} className="text-lt-green opacity-20 group-hover:opacity-40 transition-opacity group-hover:scale-110 duration-500" />
                                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                                    <p className="text-[10px] text-center font-bold text-lt-green uppercase tracking-tighter">Grand Prize: $2,500 + Certificate</p>
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            ) : null}

            {/* Upcoming Section */}
            <div>
                <h3 className="text-lg font-heading font-bold mb-6 flex items-center gap-2">
                    <Calendar size={20} className="text-lt-blue" />
                    Upcoming Hackathons
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <GlassCard key={i} className="h-48 animate-pulse">
                                <div className="w-full h-full" />
                            </GlassCard>
                        ))
                    ) : upcomingHackathons.length === 0 ? (
                        <div className="col-span-full py-12 text-center text-lt-text-muted">
                            No upcoming hackathons found. Stay tuned for announcements!
                        </div>
                    ) : (
                        upcomingHackathons.map((h) => (
                            <motion.div key={h.id} whileHover={{ y: -5 }}>
                                <GlassCard className="h-full group cursor-pointer border-white/[0.06] hover:border-lt-blue/20" onClick={() => setSelectedHackathon(h)}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-10 h-10 rounded-lt-md bg-lt-blue/10 border border-lt-blue/20 flex items-center justify-center text-lt-blue">
                                            <Calendar size={20} />
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-lt-text-muted uppercase tracking-widest">{new Date(h.start_date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <h4 className="text-base font-heading font-bold mb-2 group-hover:text-lt-blue transition-colors">{h.title}</h4>
                                    <p className="text-xs text-lt-text-secondary line-clamp-2 mb-6">{h.description}</p>
                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/[0.04]">
                                        <div className="flex items-center gap-1.5 text-xs text-lt-text-muted">
                                            <Award size={14} />
                                            <span>Multiple Prizes</span>
                                        </div>
                                        <ChevronRight size={16} className="text-lt-text-muted group-hover:text-lt-blue transition-all group-hover:translate-x-1" />
                                    </div>
                                </GlassCard>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>

            {/* Past Winners / Hall of Fame */}
            <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-heading font-bold flex items-center gap-2">
                        <Award size={20} className="text-lt-purple" />
                        Hall of Fame
                    </h3>
                    <SkeuButton variant="ghost" size="sm">View All Winners</SkeuButton>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="text-center group">
                            <div className="w-12 h-12 rounded-full ring-2 ring-white/10 ring-offset-2 ring-offset-black/20 mx-auto mb-2 overflow-hidden bg-white/[0.03] group-hover:shadow-glow transition-all duration-300">
                                <div className="w-full h-full flex items-center justify-center text-lt-text-muted font-bold text-xs">
                                    {String.fromCharCode(65 + i)}V
                                </div>
                            </div>
                            <p className="text-[10px] font-bold text-lt-text truncate">User_{i + 124}</p>
                            <p className="text-[9px] text-lt-green uppercase font-bold tracking-tighter">3 Wins</p>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    );
};

export default HackathonPlatform;
