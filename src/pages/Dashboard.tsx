import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Code2,
    BookOpen,
    Trophy,
    Flame,
    Target,
    ArrowUpRight,
    Award,
    Clock,
    Zap,
    Inbox,
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import SkeuButton from '../components/ui/SkeuButton';
import CourseCard from '../components/ui/CourseCard';
import LeaderboardRow from '../components/ui/LeaderboardRow';
import { useAuth } from '../context/AuthProvider';
import { useUserProfile } from '../hooks/useUserProfile';
import { useCourseProgress } from '../hooks/useCourseProgress';
import { useLeaderboardPreview } from '../hooks/useLeaderboardPreview';
import SmartRecommendationCard from '../components/ui/SmartRecommendationCard';
import { insforge } from '../lib/insforge';
import { useState, useEffect } from 'react';

/* ── Types ── */
interface Submission {
    title: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    status: 'Solved' | 'Attempted' | 'Failed';
    time_taken: string | null;
}

interface Achievement {
    title: string;
    description: string;
    icon: string;
    progress: number;
}

/* ── Skeleton ── */
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`animate-pulse bg-white/[0.04] rounded-lt-md ${className}`} />
);

const CardSkeleton: React.FC = () => (
    <GlassCard className="!p-5">
        <Skeleton className="w-10 h-10 rounded-lt-md mb-3" />
        <Skeleton className="w-20 h-7 mb-1" />
        <Skeleton className="w-28 h-4 mb-1" />
        <Skeleton className="w-16 h-3" />
    </GlassCard>
);

/* ── Empty State ── */
const EmptyState: React.FC<{ icon: React.ReactNode; title: string; desc: string }> = ({ icon, title, desc }) => (
    <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
            {icon}
        </div>
        <p className="text-sm font-medium mb-1">{title}</p>
        <p className="text-xs text-lt-text-muted max-w-xs">{desc}</p>
    </div>
);

/* ── Icon map ── */
const iconMap: Record<string, React.FC<{ size?: number }>> = {
    zap: Zap,
    award: Award,
    code: Code2,
    trophy: Trophy,
    flame: Flame,
    target: Target,
};

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { profile, loading: profileLoading } = useUserProfile();
    const { enrollments, loading: enrollLoading } = useCourseProgress();
    const { leaders, loading: leaderLoading } = useLeaderboardPreview(5);

    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [subsLoading, setSubsLoading] = useState(true);

    /* Greeting by time of day */
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
    const displayName = user?.profile?.name || user?.email?.split('@')[0] || 'Engineer';

    /* ── Fetch submissions & achievements ── */
    useEffect(() => {
        if (!user) return;

        const fetchExtra = async () => {
            setSubsLoading(true);
            try {
                const [subsRes, achieveRes] = await Promise.allSettled([
                    insforge.database.from('challenge_submissions').select('*').eq('user_id', user.id).order('submitted_at', { ascending: false }).limit(5),
                    insforge.database.from('achievements').select('*').eq('user_id', user.id).limit(8),
                ]);

                if (subsRes.status === 'fulfilled' && subsRes.value.data) {
                    setSubmissions(subsRes.value.data as Submission[]);
                }
                if (achieveRes.status === 'fulfilled' && achieveRes.value.data) {
                    setAchievements(achieveRes.value.data as Achievement[]);
                }
            } catch (err) {
                console.error('[Dashboard] Extra data fetch error:', err);
            } finally {
                setSubsLoading(false);
            }
        };

        fetchExtra();
    }, [user]);

    const loading = profileLoading || enrollLoading || subsLoading;

    /* ── Quick stats ── */
    const quickStats = [
        { icon: Code2, label: 'Challenges Solved', value: profile?.challenges_solved ?? 0, color: 'text-lt-green' },
        { icon: Flame, label: 'Current Streak', value: `${profile?.streak_days ?? 0} days`, color: 'text-lt-warning' },
        { icon: Trophy, label: 'Global Rank', value: profile?.global_rank ? `#${profile.global_rank}` : 'Unranked', color: 'text-lt-blue' },
        { icon: Target, label: 'Course Progress', value: enrollments.length > 0 ? `${enrollments.length} active` : 'None', color: 'text-lt-green' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-2xl font-heading font-bold">
                        {greeting}, <span className="text-lt-green">{displayName}</span>
                    </h1>
                    <p className="text-sm text-lt-text-secondary mt-1">Here's your skill development overview</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-3">
                        <GlowBadge variant="green">Level {profile?.level ?? 1}</GlowBadge>
                        {(profile?.streak_days ?? 0) > 0 && (
                            <GlowBadge variant="warning">
                                <Flame size={10} /> {profile?.streak_days} day streak
                            </GlowBadge>
                        )}
                        <GlowBadge variant="blue">{profile?.xp ?? 0} XP</GlowBadge>
                    </div>
                    <div className="w-48 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(((profile?.xp ?? 0) % 1000) / 10, 100)}%` }}
                            className="h-full bg-gradient-to-r from-lt-blue to-lt-green shadow-glow"
                        />
                    </div>
                    <p className="text-[9px] text-lt-text-muted uppercase font-bold tracking-widest leading-none">
                        {1000 - ((profile?.xp ?? 0) % 1000)} XP to Level {(profile?.level ?? 1) + 1}
                    </p>
                </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {loading
                    ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
                    : quickStats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 + i * 0.06 }}
                        >
                            <GlassCard className="!p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <div className={`w-10 h-10 rounded-lt-md bg-white/[0.03] border border-white/[0.08] flex items-center justify-center ${stat.color}`}>
                                        <stat.icon size={18} />
                                    </div>
                                    <ArrowUpRight size={14} className="text-lt-green" />
                                </div>
                                <p className="text-2xl font-heading font-bold">{stat.value}</p>
                                <p className="text-xs text-lt-text-muted mt-0.5">{stat.label}</p>
                            </GlassCard>
                        </motion.div>
                    ))
                }
            </div>

            {/* Smart Recommendation */}
            <SmartRecommendationCard />

            {/* Main Grid: Recent Challenges + Leaderboard */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Challenges */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="lg:col-span-2"
                >
                    <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                            <h3 className="font-heading text-sm font-bold flex items-center gap-2">
                                <Code2 size={16} className="text-lt-green" /> Recent Challenges
                            </h3>
                        </div>

                        {loading ? (
                            <div className="p-5 space-y-3">
                                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="w-full h-10" />)}
                            </div>
                        ) : submissions.length === 0 ? (
                            <EmptyState
                                icon={<Inbox size={20} />}
                                title="No challenges yet"
                                desc="Start solving coding challenges to see your progress here."
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-white/[0.04]">
                                            <th className="text-left px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-wider">Problem</th>
                                            <th className="text-left px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-wider">Difficulty</th>
                                            <th className="text-left px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-wider">Status</th>
                                            <th className="text-right px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-wider">Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {submissions.map((c, i) => (
                                            <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                                                <td className="px-5 py-3 font-medium">{c.title}</td>
                                                <td className="px-5 py-3">
                                                    <GlowBadge variant={c.difficulty === 'Easy' ? 'green' : c.difficulty === 'Medium' ? 'warning' : 'danger'}>
                                                        {c.difficulty}
                                                    </GlowBadge>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={c.status === 'Solved' ? 'text-lt-green' : 'text-lt-warning'}>
                                                        {c.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-right text-lt-text-muted font-code text-xs cursor-pointer hover:text-lt-green transition-colors" onClick={() => navigate('/dashboard/challenges')}>
                                                    <Clock size={12} className="inline mr-1" />{c.time_taken || '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </GlassCard>
                </motion.div>

                {/* Leaderboard Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.35 }}
                >
                    <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                            <h3 className="font-heading text-sm font-bold flex items-center gap-2">
                                <Trophy size={16} className="text-lt-warning" /> Leaderboard
                            </h3>
                        </div>

                        {leaderLoading ? (
                            <div className="p-5 space-y-3">
                                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="w-full h-10" />)}
                            </div>
                        ) : leaders.length === 0 ? (
                            <EmptyState
                                icon={<Trophy size={20} />}
                                title="Leaderboard building"
                                desc="Complete challenges and earn XP to appear on the global leaderboard."
                            />
                        ) : (
                            <div className="divide-y divide-white/[0.04]">
                                {leaders.map((entry) => (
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

            {/* Active Courses */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading text-base font-bold flex items-center gap-2">
                        <BookOpen size={16} className="text-lt-green" /> Active Courses
                    </h3>
                    <SkeuButton variant="outline" size="sm" onClick={() => navigate('/dashboard/courses')}>Browse All</SkeuButton>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <GlassCard key={i} className="!p-5">
                                <Skeleton className="w-full h-4 mb-3" />
                                <Skeleton className="w-3/4 h-3 mb-2" />
                                <Skeleton className="w-1/2 h-3" />
                            </GlassCard>
                        ))}
                    </div>
                ) : enrollments.length === 0 ? (
                    <GlassCard className="!p-0" hoverGlow={false}>
                        <EmptyState
                            icon={<BookOpen size={20} />}
                            title="No courses enrolled"
                            desc="Browse the course library and enroll in structured learning paths."
                        />
                    </GlassCard>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {enrollments.map((c) => (
                            <CourseCard
                                key={c.id}
                                {...c}
                                onClick={() => navigate(`/dashboard/course/${c.id}`)}
                            />
                        ))}
                    </div>
                )}
            </motion.div>

            {/* Achievements */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.45 }}
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading text-base font-bold flex items-center gap-2">
                        <Award size={16} className="text-lt-green" /> Achievements
                    </h3>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <GlassCard key={i} className="!p-4">
                                <div className="flex items-center gap-3 mb-3">
                                    <Skeleton className="w-9 h-9 rounded-lg" />
                                    <div className="flex-1">
                                        <Skeleton className="w-20 h-4 mb-1" />
                                        <Skeleton className="w-28 h-3" />
                                    </div>
                                </div>
                                <Skeleton className="w-full h-2" />
                            </GlassCard>
                        ))}
                    </div>
                ) : achievements.length === 0 ? (
                    <GlassCard className="!p-0" hoverGlow={false}>
                        <EmptyState
                            icon={<Award size={20} />}
                            title="No achievements yet"
                            desc="Complete challenges and courses to unlock achievements."
                        />
                    </GlassCard>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {achievements.map((a) => {
                            const IconComp = iconMap[a.icon] || Zap;
                            return (
                                <GlassCard key={a.title} className="!p-4">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${a.progress === 100
                                            ? 'bg-lt-green/10 border border-lt-green/30 text-lt-green'
                                            : 'bg-white/[0.03] border border-white/[0.08] text-lt-text-muted'
                                            }`}>
                                            <IconComp size={16} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold truncate">{a.title}</p>
                                            <p className="text-xs text-lt-text-muted truncate">{a.description}</p>
                                        </div>
                                    </div>
                                    <div className="xp-bar-track">
                                        <div
                                            className="xp-bar-fill"
                                            style={{
                                                width: `${a.progress}%`,
                                                background: a.progress === 100
                                                    ? 'linear-gradient(90deg, #00C46A, #00FF88)'
                                                    : 'linear-gradient(90deg, #1a5bc7, #1F6FEB)',
                                                boxShadow: a.progress === 100
                                                    ? '0 0 12px rgba(0, 255, 136, 0.4)'
                                                    : '0 0 12px rgba(31, 111, 235, 0.4)',
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-lt-text-muted mt-1 text-right">{a.progress}%</p>
                                </GlassCard>
                            );
                        })}
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Dashboard;
