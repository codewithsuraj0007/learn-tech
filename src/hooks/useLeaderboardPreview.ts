import { useState, useEffect, useCallback } from 'react';
import { insforge } from '../lib/insforge';

export interface LeaderboardEntry {
    id: string;
    user_id: string;
    display_name: string | null;
    xp: number;
    level: number;
    streak_days: number;
    challenges_solved: number;
    rank?: number;
}

interface UseLeaderboardReturn {
    leaders: LeaderboardEntry[];
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useLeaderboardPreview(limit = 10): UseLeaderboardReturn {
    const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchLeaders = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const { data, error: dbError } = await insforge.database
                .from('user_profiles')
                .select('id,user_id,display_name,xp,level,streak_days,challenges_solved')
                .order('xp', { ascending: false })
                .limit(limit);

            if (dbError) {
                setError(dbError.message);
                return;
            }

            const ranked = ((data as LeaderboardEntry[]) || []).map((entry, i) => ({
                ...entry,
                rank: i + 1,
            }));

            setLeaders(ranked);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchLeaders();
    }, [fetchLeaders]);

    return { leaders, loading, error, refetch: fetchLeaders };
}
