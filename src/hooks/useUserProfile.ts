import { useState, useEffect, useCallback } from 'react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

export interface UserProfile {
    id: string;
    user_id: string;
    display_name: string | null;
    xp: number;
    level: number;
    streak_days: number;
    challenges_solved: number;
    global_rank: number | null;
    created_at: string;
    updated_at: string;
}

interface UseUserProfileReturn {
    profile: UserProfile | null;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useUserProfile(): UseUserProfileReturn {
    const { user } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfile = useCallback(async () => {
        if (!user) {
            setProfile(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const { data, error: dbError } = await insforge.database
                .from('user_profiles')
                .select('*')
                .eq('user_id', user.id)
                .maybeSingle();

            if (dbError) {
                setError(dbError.message);
                return;
            }

            if (data) {
                setProfile(data as UserProfile);
            } else {
                /* Auto-create profile on first login */
                const newProfile = {
                    user_id: user.id,
                    display_name: user.profile?.name || user.email?.split('@')[0] || 'User',
                    xp: 0,
                    level: 1,
                    streak_days: 0,
                    challenges_solved: 0,
                };

                const { data: inserted, error: insertErr } = await insforge.database
                    .from('user_profiles')
                    .insert([newProfile])
                    .select()
                    .maybeSingle();

                if (insertErr) {
                    setError(insertErr.message);
                } else {
                    setProfile(inserted as UserProfile);
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    return { profile, loading, error, refetch: fetchProfile };
}
