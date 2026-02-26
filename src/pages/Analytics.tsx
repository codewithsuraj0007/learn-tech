import React from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, BarChart, Bar, LineChart, Line,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
    TrendingUp, BarChart3, GitBranch, Radar as RadarIcon,
    Inbox, RefreshCw,
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { useAnalytics } from '../hooks/useAnalytics';

/* ── Skeleton ── */
const ChartSkeleton: React.FC = () => (
    <div className="animate-pulse space-y-3">
        <div className="h-4 w-32 bg-white/[0.04] rounded" />
        <div className="h-48 bg-white/[0.03] rounded-lt-md" />
    </div>
);

/* ── Empty chart state ── */
const EmptyChart: React.FC<{ label: string }> = ({ label }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
            <Inbox size={20} />
        </div>
        <p className="text-sm font-medium mb-1">No data yet</p>
        <p className="text-xs text-lt-text-muted max-w-xs">{label}</p>
    </div>
);

/* ── Custom Tooltip ── */
const CustomTooltip: React.FC<{ active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }> = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-card !p-3 text-xs !border-white/10">
            <p className="font-heading font-bold text-lt-text mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} className="text-lt-text-secondary">
                    <span className="text-lt-green font-bold">{p.value}</span> {p.name}
                </p>
            ))}
        </div>
    );
};

/* ── Chart config ── */
const CHART_GREEN = '#00FF88';
const CHART_BLUE = '#1F6FEB';
const CHART_GRID = 'rgba(255,255,255,0.04)';
const CHART_AXIS = '#64748B';

const Analytics: React.FC = () => {
    const {
        xpHistory, weeklyActivity, courseTimeline, skillDistribution,
        evaluations, readinessScore,
        loading, refetch,
    } = useAnalytics();

    const sectionDelay = (i: number) => ({ duration: 0.5, delay: 0.1 + i * 0.08 });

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
                        Performance <span className="text-lt-green">Analytics</span>
                    </h1>
                    <p className="text-sm text-lt-text-secondary mt-1">
                        Track your growth, activity, and skill distribution
                    </p>
                </div>
                <button
                    onClick={() => refetch()}
                    className="skeu-btn skeu-btn-ghost text-xs gap-2"
                >
                    <RefreshCw size={14} /> Refresh
                </button>
            </motion.div>

            {/* Top Metrics: Readiness */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={sectionDelay(0)}>
                <GlassCard className="bg-gradient-to-br from-lt-green/[0.05] to-transparent border-lt-green/20">
                    <div className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="relative w-40 h-40 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90">
                                <circle cx="80" cy="80" r="70" className="fill-none stroke-white/5" strokeWidth="12" />
                                <circle cx="80" cy="80" r="70" className="fill-none stroke-lt-green" strokeWidth="12" strokeDasharray={440} strokeDashoffset={440 - (440 * readinessScore / 100)} strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-heading font-bold text-lt-text">{readinessScore}%</span>
                                <span className="text-[10px] text-lt-text-muted uppercase font-bold tracking-widest">Readiness</span>
                            </div>
                        </div>
                        <div className="flex-1 space-y-4">
                            <div>
                                <h2 className="text-xl font-heading font-bold mb-1">Recruitment Readiness Score</h2>
                                <p className="text-sm text-lt-text-secondary">Your real-time score based on challenge performance, skill proficiency, and AI evaluations.</p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-lt-md">
                                    <p className="text-[10px] font-bold text-lt-text-muted uppercase mb-1">Evaluation Avg</p>
                                    <p className="text-lg font-bold text-lt-blue">{evaluations.length > 0 ? Math.round(evaluations.reduce((a: number, b: any) => a + b.score, 0) / evaluations.length) : 0}%</p>
                                </div>
                                <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-lt-md">
                                    <p className="text-[10px] font-bold text-lt-text-muted uppercase mb-1">Skill Bonus</p>
                                    <p className="text-lg font-bold text-lt-green">+15%</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Recent AI Feedback */}
            {evaluations.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={sectionDelay(0.5)}>
                    <GlassCard className="!p-0 overflow-hidden">
                        <div className="px-5 py-4 border-b border-white/[0.06] bg-white/[0.02]">
                            <h3 className="text-xs font-heading font-bold text-lt-text uppercase tracking-widest">Recent AI Mentorship Feedback</h3>
                        </div>
                        <div className="divide-y divide-white/[0.04]">
                            {evaluations.map((ev) => (
                                <div key={ev.id} className="p-5 flex gap-4">
                                    <div className={`w-10 h-10 rounded-lt-md flex items-center justify-center shrink-0 border ${ev.score >= 80 ? 'bg-lt-green/10 border-lt-green/20 text-lt-green' : 'bg-lt-warning/10 border-lt-warning/20 text-lt-warning'}`}>
                                        {ev.score}%
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[10px] font-bold text-lt-text-muted uppercase tracking-wider">{new Date(ev.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-xs text-lt-text-secondary italic line-clamp-2">"{ev.feedback}"</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </motion.div>
            )}

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ─── XP Growth ─── */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={sectionDelay(0)}>
                    <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                        <div className="flex items-center gap-2 px-5 py-4 border-b border-white/[0.06]">
                            <TrendingUp size={16} className="text-lt-green" />
                            <h3 className="font-heading text-sm font-bold">XP Growth</h3>
                        </div>
                        <div className="p-5">
                            {loading ? (
                                <ChartSkeleton />
                            ) : xpHistory.length === 0 ? (
                                <EmptyChart label="Earn XP by completing challenges and courses to see your growth chart." />
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <AreaChart data={xpHistory}>
                                        <defs>
                                            <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor={CHART_GREEN} stopOpacity={0.3} />
                                                <stop offset="100%" stopColor={CHART_GREEN} stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid stroke={CHART_GRID} strokeDasharray="3 3" />
                                        <XAxis dataKey="date" tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Area type="monotone" dataKey="total" name="Total XP" stroke={CHART_GREEN} fill="url(#xpGrad)" strokeWidth={2} dot={false} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </GlassCard>
                </motion.div>

                {/* ─── Weekly Activity ─── */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={sectionDelay(1)}>
                    <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                        <div className="flex items-center gap-2 px-5 py-4 border-b border-white/[0.06]">
                            <BarChart3 size={16} className="text-lt-blue" />
                            <h3 className="font-heading text-sm font-bold">Weekly Activity</h3>
                        </div>
                        <div className="p-5">
                            {loading ? (
                                <ChartSkeleton />
                            ) : weeklyActivity.every((d) => d.count === 0) ? (
                                <EmptyChart label="Your weekly activity will appear here once you start using the platform." />
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart data={weeklyActivity}>
                                        <CartesianGrid stroke={CHART_GRID} strokeDasharray="3 3" />
                                        <XAxis dataKey="day" tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Bar dataKey="count" name="Activities" fill={CHART_BLUE} radius={[4, 4, 0, 0]} maxBarSize={32} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </GlassCard>
                </motion.div>

                {/* ─── Course Completion Timeline ─── */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={sectionDelay(2)}>
                    <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                        <div className="flex items-center gap-2 px-5 py-4 border-b border-white/[0.06]">
                            <GitBranch size={16} className="text-lt-warning" />
                            <h3 className="font-heading text-sm font-bold">Course Progress</h3>
                        </div>
                        <div className="p-5">
                            {loading ? (
                                <ChartSkeleton />
                            ) : courseTimeline.length === 0 ? (
                                <EmptyChart label="Enroll in courses to track your completion timeline here." />
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <LineChart data={courseTimeline}>
                                        <CartesianGrid stroke={CHART_GRID} strokeDasharray="3 3" />
                                        <XAxis dataKey="title" tick={{ fill: CHART_AXIS, fontSize: 10 }} axisLine={false} tickLine={false} interval={0} angle={-15} />
                                        <YAxis tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Line type="monotone" dataKey="progress" name="Progress %" stroke="#FACC15" strokeWidth={2} dot={{ r: 4, fill: '#FACC15', strokeWidth: 0 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </GlassCard>
                </motion.div>

                {/* ─── Skill Distribution ─── */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={sectionDelay(3)}>
                    <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                        <div className="flex items-center gap-2 px-5 py-4 border-b border-white/[0.06]">
                            <RadarIcon size={16} className="text-lt-green" />
                            <h3 className="font-heading text-sm font-bold">Skill Distribution</h3>
                        </div>
                        <div className="p-5">
                            {loading ? (
                                <ChartSkeleton />
                            ) : skillDistribution.length === 0 ? (
                                <EmptyChart label="Complete challenges and courses to see your skill breakdown." />
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <RadarChart data={skillDistribution} cx="50%" cy="50%" outerRadius="70%">
                                        <PolarGrid stroke={CHART_GRID} />
                                        <PolarAngleAxis dataKey="skill" tick={{ fill: CHART_AXIS, fontSize: 11 }} />
                                        <PolarRadiusAxis tick={false} axisLine={false} />
                                        <Radar name="Skills" dataKey="value" stroke={CHART_GREEN} fill={CHART_GREEN} fillOpacity={0.15} strokeWidth={2} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </div>
    );
};

export default Analytics;
