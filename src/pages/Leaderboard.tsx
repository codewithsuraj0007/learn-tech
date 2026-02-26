import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Medal, Flame, Target, Search, Inbox, Crown } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import LeaderboardRow from '../components/ui/LeaderboardRow';
import { useAuth } from '../context/AuthProvider';
import { insforge } from '../lib/insforge';

/* ── Types ── */
interface LeaderEntry {
    id: string;
    user_id: string;
    display_name: string | null;
    xp: number;
    level: number;
    streak_days: number;
    challenges_solved: number;
    rank?: number;
}

/* ── Skeleton ── */
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`animate-pulse bg-white/[0.04] rounded-lt-md ${className}`} />
);

const Leaderboard: React.FC = () => {
    const { user } = useAuth();
    const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [timeFilter, setTimeFilter] = useState<'all' | 'monthly' | 'weekly'>('all');

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            try {
                const { data, error } = await insforge.database
                    .from('user_profiles')
                    .select('id,user_id,display_name,xp,level,streak_days,challenges_solved')
                    .order('xp', { ascending: false })
                    .limit(100);

                if (!error && data) {
                    setLeaders(
                        (data as LeaderEntry[]).map((entry, i) => ({
                            ...entry,
                            rank: i + 1,
                        }))
                    );
                }
            } catch (err) {
                console.error('[Leaderboard] Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, []);

    /* Derived data */
    const filtered = leaders.filter((l) =>
        (l.display_name || '').toLowerCase().includes(search.toLowerCase())
    );

    const currentUserEntry = leaders.find((l) => l.user_id === user?.id);

    const topThree = filtered.slice(0, 3);
    const rest = filtered.slice(3);

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-2xl font-heading font-bold mb-1">
                    Global <span className="text-lt-warning">Leaderboard</span>
                </h1>
                <p className="text-sm text-lt-text-secondary">Compete with fellow engineers and climb the ranks</p>
            </motion.div>

            {/* Your Rank Card */}
            {currentUserEntry && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    <GlassCard className="!p-5 border-lt-green/20 bg-lt-green/[0.02]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-lt-green/20 to-lt-blue/20 border-2 border-lt-green/30 flex items-center justify-center text-lg font-bold text-lt-green">
                                    #{currentUserEntry.rank}
                                </div>
                                <div>
                                    <p className="text-sm font-heading font-medium text-lt-text-muted">Your Rank</p>
                                    <p className="text-xl font-heading font-bold text-lt-green">
                                        {currentUserEntry.display_name || 'You'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-6">
                                <div className="text-center">
                                    <p className="text-lg font-heading font-bold">{currentUserEntry.xp.toLocaleString()}</p>
                                    <p className="text-xs text-lt-text-muted">XP</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg font-heading font-bold">{currentUserEntry.level}</p>
                                    <p className="text-xs text-lt-text-muted">Level</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg font-heading font-bold">{currentUserEntry.streak_days}</p>
                                    <p className="text-xs text-lt-text-muted">Streak</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg font-heading font-bold">{currentUserEntry.challenges_solved}</p>
                                    <p className="text-xs text-lt-text-muted">Solved</p>
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </motion.div>
            )}

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="flex flex-col sm:flex-row gap-3"
            >
                <div className="relative flex-1">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-lt-text-muted" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] rounded-lt-md text-lt-text placeholder:text-lt-text-muted focus:outline-none focus:border-lt-green/30 focus:shadow-glow transition-all duration-200 font-code"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'monthly', 'weekly'] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTimeFilter(t)}
                            className={`px-4 py-2 text-xs font-heading font-semibold rounded-lt-md border transition-all duration-200 capitalize ${timeFilter === t
                                ? 'bg-lt-warning/10 border-lt-warning/30 text-lt-warning'
                                : 'bg-white/[0.03] border-white/[0.06] text-lt-text-muted hover:text-lt-text hover:border-white/10'
                                }`}
                        >
                            {t === 'all' ? 'All Time' : t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Top 3 Podium */}
            {!loading && topThree.length >= 3 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="grid grid-cols-3 gap-4"
                >
                    {[topThree[1], topThree[0], topThree[2]].map((entry, i) => {
                        const rank = [2, 1, 3][i];
                        const heights = ['h-28', 'h-36', 'h-24'];
                        const colors = ['text-gray-300', 'text-yellow-400', 'text-amber-600'];
                        const bgColors = ['bg-gray-300/5 border-gray-300/20', 'bg-yellow-400/5 border-yellow-400/20', 'bg-amber-600/5 border-amber-600/20'];

                        return (
                            <motion.div
                                key={entry.user_id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="flex flex-col items-center"
                            >
                                <GlassCard className={`!p-4 w-full flex flex-col items-center justify-end ${heights[i]} ${bgColors[i]}`}>
                                    <Crown size={rank === 1 ? 28 : 20} className={colors[i]} />
                                    <div className="w-12 h-12 mt-2 rounded-full bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/10 flex items-center justify-center text-sm font-bold">
                                        {(entry.display_name || 'A').charAt(0).toUpperCase()}
                                    </div>
                                    <p className="text-sm font-heading font-bold mt-2 truncate max-w-full">{entry.display_name || 'Anonymous'}</p>
                                    <p className={`text-lg font-heading font-bold mt-1 ${colors[i]}`}>#{rank}</p>
                                    <div className="flex items-center gap-1 text-xs text-lt-green mt-1">
                                        <TrendingUp size={10} />
                                        {entry.xp.toLocaleString()} XP
                                    </div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}

            {/* Full List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
            >
                <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                    <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                        <h3 className="font-heading text-sm font-bold flex items-center gap-2">
                            <Trophy size={16} className="text-lt-warning" /> Rankings
                        </h3>
                        <span className="text-xs text-lt-text-muted">{filtered.length} users</span>
                    </div>

                    {loading ? (
                        <div className="p-5 space-y-3">
                            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="w-full h-12" />)}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
                                <Inbox size={20} />
                            </div>
                            <p className="text-sm font-medium mb-1">No users found</p>
                            <p className="text-xs text-lt-text-muted max-w-xs">Try adjusting your search criteria.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/[0.04]">
                            {(rest.length > 0 ? rest : filtered).map((entry) => (
                                <LeaderboardRow
                                    key={entry.user_id}
                                    rank={entry.rank ?? 0}
                                    name={entry.display_name || 'Anonymous'}
                                    xp={entry.xp}
                                    level={entry.level}
                                    isCurrentUser={entry.user_id === user?.id}
                                />
                            ))}
                        </div>
                    )}
                </GlassCard>
            </motion.div>
        </div>
    );
};

export default Leaderboard;
