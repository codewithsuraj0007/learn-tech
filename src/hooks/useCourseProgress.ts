import { useState, useEffect, useCallback } from 'react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

export interface Enrollment {
    id: string;
    user_id: string;
    title: string;
    category: string;
    duration: string | null;
    lessons: number;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    progress: number;
    enrolled_at: string;
}

interface UseCourseProgressReturn {
    enrollments: Enrollment[];
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useCourseProgress(): UseCourseProgressReturn {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEnrollments = useCallback(async () => {
        if (!user) {
            setEnrollments([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const { data, error: dbError } = await insforge.database
                .from('course_enrollments')
                .select('*')
                .eq('user_id', user.id)
                .order('enrolled_at', { ascending: false });

            if (dbError) {
                setError(dbError.message);
                return;
            }

            setEnrollments((data as Enrollment[]) || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load enrollments');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchEnrollments();
    }, [fetchEnrollments]);

    return { enrollments, loading, error, refetch: fetchEnrollments };
}
