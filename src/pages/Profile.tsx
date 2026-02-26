import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    User, Award, Shield, Star, Copy, Check,
    Twitter, Linkedin, ExternalLink, Inbox, Zap, Clock, Code,
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import { useAuth } from '../context/AuthProvider';
import { useUserProfile } from '../hooks/useUserProfile';
import { insforge, nativeFetch } from '../lib/insforge';

/* ── Types ── */
interface Certificate {
    id: string;
    title: string;
    issued_at: string;
    category: string;
}

interface Badge {
    id: string;
    name: string;
    description: string;
    icon_url: string;
    earned_at: string;
}

interface EvaluationHistory {
    id: string;
    submission_id: string;
    score: number;
    feedback: string;
    time_complexity: string;
    space_complexity: string;
    created_at: string;
    challenge_title?: string;
}

interface SkillBadge {
    name: string;
    count: number;
}

/* ── XP Level Calculation ── */
function xpForLevel(level: number): number {
    return level * 500;
}

const Profile: React.FC = () => {
    const { user } = useAuth();
    const { profile, loading: profileLoading } = useUserProfile();

    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [badges, setBadges] = useState<Badge[]>([]);
    const [history, setHistory] = useState<EvaluationHistory[]>([]);
    const [skills, setSkills] = useState<SkillBadge[]>([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    const displayName = profile?.display_name || user?.email?.split('@')[0] || 'Engineer';
    const xpProgress = profile ? Math.min(100, (profile.xp / xpForLevel(profile.level)) * 100) : 0;

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch All Stats Concurrently using nativeFetch
                const [certRes, badgeRes, evalRes, subRes] = await Promise.all([
                    nativeFetch(`/records/certificates?user_id=eq.${user.id}&order=issued_at.desc`),
                    nativeFetch(`/records/user_badges?user_id=eq.${user.id}&select=*,badges(*)`),
                    nativeFetch(`/records/evaluations?select=*,submissions(content,challenges(title))&order=evaluated_at.desc`),
                    nativeFetch(`/records/submissions?user_id=eq.${user.id}&status=eq.completed`)
                ]);

                if (certRes.ok) {
                    setCertificates(await certRes.json());
                }

                if (badgeRes.ok) {
                    const data = await badgeRes.json();
                    const flattened = data.map((b: any) => ({
                        id: b.badges.id,
                        name: b.badges.name,
                        description: b.badges.description,
                        icon_url: b.badges.icon_url,
                        earned_at: b.earned_at
                    }));
                    setBadges(flattened);
                }

                if (evalRes.ok) {
                    const data = await evalRes.json();
                    const hist = data.map((e: any) => ({
                        id: e.id,
                        submission_id: e.submission_id,
                        score: e.score,
                        feedback: e.feedback,
                        time_complexity: e.time_complexity,
                        space_complexity: e.space_complexity,
                        created_at: e.evaluated_at,
                        challenge_title: e.submissions?.challenges?.title || 'Unknown Challenge'
                    }));
                    setHistory(hist);
                }

                if (subRes.ok) {
                    const data = await subRes.json();
                    setSkills([{ name: 'Completed Tasks', count: data.length }]);
                }

            } catch (err) {
                console.error('[Profile] fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const profileUrl = typeof window !== 'undefined' ? window.location.href : '';

    const shareAchievement = (title: string, detail: string, achievementType: 'badge' | 'certificate' | 'challenge', metrics?: any) => {
        let text = '';
        if (achievementType === 'badge') {
            text = `🏆 I just earned the "${title}" badge on LearnTech! ${detail} #LearnTech #Coding #AI`;
        } else if (achievementType === 'certificate') {
            text = `🎓 I'm officially certified in "${title}" by LearnTech! #ProfessionalGrowth #Certification`;
        } else if (achievementType === 'challenge') {
            const complexity = metrics?.time ? ` with ${metrics.time} efficiency` : '';
            text = `🚀 I just solved the "${title}" challenge on LearnTech${complexity}! Feedback: ${detail.substring(0, 50)}... #Algorithm #CleanCode`;
        }

        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(profileUrl)}`;
        window.open(url, '_blank');
    };

    const shareAchievementLinkedIn = (title: string, detail: string) => {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(profileUrl)}`, '_blank');
    };

    const isLoading = loading || profileLoading;

    return (
        <div className="space-y-6 max-w-5xl mx-auto p-4 sm:p-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <GlassCard className="!p-0 overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-lt-green/20 via-lt-blue/20 to-lt-green/20" />
                    <div className="px-6 pb-6 -mt-12 flex flex-col sm:flex-row items-end gap-6">
                        <div className="w-24 h-24 rounded-2xl bg-lt-secondary border-4 border-lt-primary flex items-center justify-center shadow-xl">
                            <User size={40} className="text-lt-green" />
                        </div>
                        <div className="flex-1 pb-2">
                            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">{displayName}</h1>
                            <p className="text-lt-text-muted">{user?.email}</p>
                        </div>
                        <div className="flex gap-3 mb-2">
                            <GlowBadge variant="green">Level {profile?.level || 1}</GlowBadge>
                            <GlowBadge variant="blue">{profile?.xp || 0} XP</GlowBadge>
                        </div>
                    </div>
                </GlassCard>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Badges & Certificates */}
                <div className="lg:col-span-1 space-y-6">
                    <GlassCard>
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Shield className="text-lt-green" size={20} /> Badges
                        </h3>
                        {badges.length === 0 ? (
                            <p className="text-sm text-lt-text-muted text-center py-4">No badges earned yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {badges.map(badge => (
                                    <div key={badge.id} className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.05] hover:border-lt-green/30 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <img src={badge.icon_url} alt={badge.name} className="w-10 h-10" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold truncate">{badge.name}</p>
                                                <p className="text-[10px] text-lt-text-muted truncate">{badge.description}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => shareAchievement(badge.name, badge.description, 'badge')} className="p-1 px-2 text-xs flex items-center gap-1 rounded bg-white/5 hover:bg-lt-blue/10 hover:text-lt-blue transition-colors">
                                                    <Twitter size={12} /> Share
                                                </button>
                                                <button onClick={() => shareAchievementLinkedIn(badge.name, badge.description)} className="p-1 px-2 text-xs flex items-center gap-1 rounded bg-white/5 hover:bg-lt-blue/10 hover:text-lt-blue transition-colors">
                                                    <Linkedin size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </GlassCard>

                    <GlassCard>
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Award className="text-lt-warning" size={20} /> Certificates
                        </h3>
                        {certificates.length === 0 ? (
                            <p className="text-sm text-lt-text-muted text-center py-4">Finish courses to earn certificates.</p>
                        ) : (
                            <div className="space-y-3">
                                {certificates.map(cert => (
                                    <div key={cert.id} className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.05] group">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-bold">{cert.title}</p>
                                                <p className="text-[10px] text-lt-text-muted">{cert.category} • {new Date(cert.issued_at).toLocaleDateString()}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => shareAchievement(cert.title, `Certified in ${cert.category}`, 'certificate')} className="p-1 px-2 text-xs flex items-center gap-1 rounded bg-white/5 hover:bg-lt-blue/10 hover:text-lt-blue transition-colors">
                                                    <Twitter size={10} /> Share
                                                </button>
                                                <button onClick={() => shareAchievementLinkedIn(cert.title, `Certified in ${cert.category}`)} className="p-1 px-2 text-xs flex items-center gap-1 rounded bg-white/5 hover:bg-lt-blue/10 hover:text-lt-blue transition-colors">
                                                    <Linkedin size={10} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </GlassCard>
                </div>

                {/* Right Column: Submission History */}
                <div className="lg:col-span-2 space-y-6">
                    <GlassCard className="h-full">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Clock className="text-lt-blue" size={20} /> Submission History
                        </h3>
                        {history.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-lt-text-muted">
                                <Code size={40} className="mb-4 opacity-20" />
                                <p>No submissions yet.</p>
                                <p className="text-xs">Start a challenge to see your history!</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-xs text-lt-text-muted border-b border-white/5">
                                            <th className="pb-3 pr-4">Challenge</th>
                                            <th className="pb-3 pr-4">Score</th>
                                            <th className="pb-3 pr-4">Efficiency</th>
                                            <th className="pb-3 pr-4">Date</th>
                                            <th className="pb-3">Share</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.03]">
                                        {history.map(item => (
                                            <tr key={item.id} className="group hover:bg-white/[0.01]">
                                                <td className="py-4 pr-4">
                                                    <p className="text-sm font-medium">{item.challenge_title}</p>
                                                    <p className="text-[10px] text-lt-text-muted line-clamp-1">{item.feedback}</p>
                                                </td>
                                                <td className="py-4 pr-4">
                                                    <span className={`text-xs font-bold ${item.score >= 70 ? 'text-lt-green' : 'text-lt-danger'}`}>
                                                        {item.score}%
                                                    </span>
                                                </td>
                                                <td className="py-4 pr-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-mono text-lt-blue">{item.time_complexity}</span>
                                                        <span className="text-[10px] font-mono text-lt-text-muted">{item.space_complexity}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 pr-4 text-xs text-lt-text-muted">
                                                    {new Date(item.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="py-4">
                                                    <button
                                                        onClick={() => shareAchievement(item.challenge_title || 'Challenge', item.feedback, 'challenge', { time: item.time_complexity })}
                                                        className="p-1.5 rounded-lt-sm bg-white/5 hover:bg-lt-blue/10 hover:text-lt-blue transition-colors"
                                                        title="Share achievement"
                                                    >
                                                        <Twitter size={12} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default Profile;
