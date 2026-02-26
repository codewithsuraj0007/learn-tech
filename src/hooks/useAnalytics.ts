import { useState, useEffect, useCallback } from 'react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

/* ── Types ── */
export interface XPHistoryPoint {
    date: string;
    xp: number;
    total: number;
    source: string;
}

export interface ActivityDay {
    day: string;
    count: number;
}

export interface CourseTimelinePoint {
    title: string;
    progress: number;
    enrolled_at: string;
}

export interface SkillDistribution {
    skill: string;
    value: number;
}

export interface EvaluationSummary {
    id: string;
    score: number;
    feedback: string;
    created_at: string;
}

interface AnalyticsData {
    xpHistory: XPHistoryPoint[];
    weeklyActivity: ActivityDay[];
    courseTimeline: CourseTimelinePoint[];
    skillDistribution: SkillDistribution[];
    evaluations: EvaluationSummary[];
    readinessScore: number;
}

interface UseAnalyticsReturn extends AnalyticsData {
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

/* ── Helpers ── */
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function aggregateByDay(rows: { created_at: string }[]): ActivityDay[] {
    const counts: Record<string, number> = {};
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        counts[DAY_NAMES[d.getDay()]] = 0;
    }
    for (const row of rows) {
        const d = new Date(row.created_at);
        const key = DAY_NAMES[d.getDay()];
        if (key in counts) counts[key]++;
    }
    return Object.entries(counts).map(([day, count]) => ({ day, count }));
}

function aggregateSkills(
    submissions: { difficulty: string }[],
    enrollments: { category: string }[]
): SkillDistribution[] {
    const map: Record<string, number> = {};
    for (const s of submissions) {
        const key = s.difficulty || 'Other';
        map[key] = (map[key] || 0) + 1;
    }
    for (const e of enrollments) {
        const key = e.category || 'General';
        map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).map(([skill, value]) => ({ skill, value }));
}

/* ── Hook ── */
export function useAnalytics(): UseAnalyticsReturn {
    const { user } = useAuth();
    const [data, setData] = useState<AnalyticsData>({
        xpHistory: [],
        weeklyActivity: [],
        courseTimeline: [],
        skillDistribution: [],
        evaluations: [],
        readinessScore: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAnalytics = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const results = await Promise.allSettled([
                insforge.database
                    .from('xp_history')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: true })
                    .limit(50),
                insforge.database
                    .from('activity_log')
                    .select('*')
                    .eq('user_id', user.id)
                    .gte('created_at', sevenDaysAgo.toISOString())
                    .order('created_at', { ascending: true }),
                insforge.database
                    .from('course_enrollments')
                    .select('title, progress, enrolled_at, category')
                    .eq('user_id', user.id)
                    .order('enrolled_at', { ascending: true }),
                insforge.database
                    .from('challenge_submissions')
                    .select('difficulty')
                    .eq('user_id', user.id),
                insforge.database
                    .from('evaluations')
                    .select('id, score, feedback, created_at')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })
                    .limit(5),
                insforge.database
                    .from('user_skills')
                    .select('skill_id, proficiency_level')
                    .eq('user_id', user.id),
            ]);

            const xpRes = results[0];
            const activityRes = results[1];
            const enrollRes = results[2];
            const subRes = results[3];
            const evalRes = results[4];
            const skillRes = results[5];

            const xpRows = xpRes.status === 'fulfilled' && xpRes.value.data
                ? (xpRes.value.data as { xp_gained: number; total_xp: number; source: string; created_at: string }[])
                : [];

            const activityRows = activityRes.status === 'fulfilled' && activityRes.value.data
                ? (activityRes.value.data as { created_at: string }[])
                : [];

            const enrollRows = enrollRes.status === 'fulfilled' && enrollRes.value.data
                ? (enrollRes.value.data as { title: string; progress: number; enrolled_at: string; category: string }[])
                : [];

            const subRows = subRes.status === 'fulfilled' && subRes.value.data
                ? (subRes.value.data as { difficulty: string }[])
                : [];

            const evalRows = evalRes.status === 'fulfilled' && evalRes.value.data
                ? (evalRes.value.data as EvaluationSummary[])
                : [];

            const skillRows = skillRes.status === 'fulfilled' && skillRes.value.data
                ? (skillRes.value.data as { skill_id: string; proficiency_level: number }[])
                : [];

            // Calculate readiness score (average of last 5 evaluations + skill proficiency bonus)
            const avgEval = evalRows.length > 0 ? evalRows.reduce((a, b) => a + b.score, 0) / evalRows.length : 0;
            const skillBonus = Math.min(skillRows.length * 5, 25); // Max 25% from skills
            const calculatedReadiness = Math.round(Math.min(avgEval + skillBonus, 100));

            setData({
                xpHistory: xpRows.map((r) => ({
                    date: new Date(r.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
                    xp: r.xp_gained,
                    total: r.total_xp,
                    source: r.source,
                })),
                weeklyActivity: aggregateByDay(activityRows),
                courseTimeline: enrollRows.map((r) => ({
                    title: r.title,
                    progress: r.progress,
                    enrolled_at: r.enrolled_at,
                })),
                skillDistribution: aggregateSkills(subRows, enrollRows),
                evaluations: evalRows,
                readinessScore: calculatedReadiness,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    return { ...data, loading, error, refetch: fetchAnalytics };
}
