import { useState, useEffect, useCallback } from 'react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

export interface CourseUnit {
    id: string;
    video_id: string;
    title: string;
    description: string;
    duration_seconds: number;
    thumbnail_url: string;
    position: number;
    phase: 'Beginner' | 'Intermediate' | 'Advanced' | 'Projects';
    is_completed?: boolean;
}

export const useCourseContent = (courseId: string | undefined) => {
    const { user } = useAuth();
    const [course, setCourse] = useState<any>(null);
    const [units, setUnits] = useState<CourseUnit[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchContent = useCallback(async () => {
        if (!courseId) return;

        try {
            setLoading(true);

            // 1. Fetch course details
            const { data: courseData, error: courseError } = await insforge.database
                .from('courses')
                .select('*')
                .eq('id', courseId)
                .single();

            if (courseError) throw courseError;
            setCourse(courseData);

            // 2. Fetch units for the course
            const { data: unitsData, error: unitsError } = await insforge.database
                .from('course_units')
                .select('*')
                .eq('course_id', courseId)
                .order('position', { ascending: true });

            if (unitsError) throw unitsError;

            // 3. Fetch user progress for these units
            if (user) {
                const { data: progressData, error: progressError } = await insforge.database
                    .from('user_unit_progress')
                    .select('unit_id, is_completed')
                    .eq('user_id', user.id);

                if (progressError) throw progressError;

                const progressMap = new Map(
                    progressData.map((p: any) => [p.unit_id, p.is_completed])
                );

                const augmentedUnits = unitsData.map((unit: any) => ({
                    ...unit,
                    is_completed: progressMap.get(unit.id) || false
                }));
                setUnits(augmentedUnits);
            } else {
                setUnits(unitsData);
            }

        } catch (err: any) {
            console.error('Error fetching course content:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [courseId, user]);

    useEffect(() => {
        fetchContent();
    }, [fetchContent]);

    const updateProgress = async (unitId: string, watchTime: number, isCompleted: boolean) => {
        if (!user) return;

        try {
            await insforge.database
                .from('user_unit_progress')
                .upsert({
                    user_id: user.id,
                    unit_id: unitId,
                    watch_time: watchTime,
                    is_completed: isCompleted,
                    last_watched_at: new Date().toISOString()
                }, { onConflict: 'user_id, unit_id' });

            // Locally update state to reflect completion immediately
            if (isCompleted) {
                setUnits(prev => prev.map(u => u.id === unitId ? { ...u, is_completed: true } : u));
            }
        } catch (err) {
            console.error('Error updating progress:', err);
        }
    };

    return { course, units, loading, error, updateProgress, refetch: fetchContent };
};
