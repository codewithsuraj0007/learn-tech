import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, BookOpen, Code2, Trophy } from 'lucide-react';
import GlassCard from './GlassCard';
import { useCourseProgress } from '../../hooks/useCourseProgress';
import { useUserProfile } from '../../hooks/useUserProfile';

/* ── Recommendation engine logic ── */
interface Recommendation {
    title: string;
    description: string;
    cta: string;
    icon: React.ReactNode;
    link: string;
    priority: number;
}

function computeRecommendation(
    profile: { xp: number; level: number; challenges_solved: number; streak_days: number } | null,
    enrollments: { id: string; title: string; progress: number }[]
): Recommendation | null {
    if (!profile) return null;

    const recommendations: Recommendation[] = [];

    /* 1. Continue an in-progress course */
    const activeCourse = enrollments.find((e) => e.progress > 0 && e.progress < 100);
    if (activeCourse) {
        recommendations.push({
            title: `Continue "${activeCourse.title}"`,
            description: `You're ${activeCourse.progress}% through this course. Keep up the momentum!`,
            cta: 'Resume Course',
            icon: <BookOpen size={20} />,
            link: `/dashboard/course/${activeCourse.id}`,
            priority: activeCourse.progress > 50 ? 10 : 7,
        });
    }

    /* 2. Start first course if none enrolled */
    if (enrollments.length === 0) {
        recommendations.push({
            title: 'Explore Available Courses',
            description: "You haven't enrolled in any courses yet. Browse our structured learning paths.",
            cta: 'Browse Courses',
            icon: <BookOpen size={20} />,
            link: '/dashboard/courses',
            priority: 8,
        });
    }

    /* 3. Practice challenges if few solved */
    if (profile.challenges_solved < 5) {
        recommendations.push({
            title: 'Solve Coding Challenges',
            description: `You've solved ${profile.challenges_solved} challenges. Solve more to boost your XP and ranking.`,
            cta: 'Start Challenge',
            icon: <Code2 size={20} />,
            link: '/dashboard/challenges',
            priority: 6,
        });
    }

    /* 5. Career Readiness */
    if (profile.xp > 500) {
        recommendations.push({
            title: 'Test Your Interview Readiness',
            description: "Your XP is impressive! Try an AI Mock Interview to see if you're ready for Tier-1 companies.",
            cta: 'Start Mock Interview',
            icon: <Trophy size={20} />,
            link: '/dashboard/interview-simulator',
            priority: 9,
        });
    }

    if (recommendations.length === 0) return null;

    /* Pick highest priority */
    recommendations.sort((a, b) => b.priority - a.priority);
    return recommendations[0];
}

/* ── Component ── */
const SmartRecommendationCard: React.FC = () => {
    const { profile } = useUserProfile();
    const { enrollments } = useCourseProgress();

    const rec = computeRecommendation(profile, enrollments);

    if (!rec) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
        >
            <GlassCard className="!p-0 overflow-hidden relative" hoverGlow={false}>
                {/* Accent gradient bar at top */}
                <div className="h-1 w-full bg-gradient-to-r from-lt-green via-lt-blue to-lt-green" />

                <div className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lt-md bg-lt-green/10 border border-lt-green/20 flex items-center justify-center text-lt-green flex-shrink-0">
                        {rec.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles size={12} className="text-lt-warning" />
                            <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-lt-warning">
                                Smart Recommendation
                            </span>
                        </div>
                        <h4 className="text-sm font-heading font-bold mb-1 truncate">{rec.title}</h4>
                        <p className="text-xs text-lt-text-secondary leading-relaxed">{rec.description}</p>
                    </div>
                    <a
                        href={rec.link}
                        className="flex-shrink-0 skeu-btn skeu-btn-outline !px-3 !py-1.5 text-xs gap-1"
                    >
                        {rec.cta} <ArrowRight size={12} />
                    </a>
                </div>
            </GlassCard>
        </motion.div>
    );
};

export default SmartRecommendationCard;
