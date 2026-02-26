import { insforge } from '../lib/insforge';

export const checkCertificateEligibility = async (courseId: string, userId: string) => {
    try {
        // 1. Get total units for course
        const { count: totalUnits, error: unitsError } = await insforge.database
            .from('course_units')
            .select('*', { count: 'exact', head: true })
            .eq('course_id', courseId);

        if (unitsError) throw unitsError;

        // 2. Get completed units for user
        const { count: completedUnits, error: progressError } = await insforge.database
            .from('user_unit_progress')
            .select('unit_id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_completed', true)
            .in('unit_id', (
                await insforge.database
                    .from('course_units')
                    .select('id')
                    .eq('course_id', courseId)
            ).data?.map(u => u.id) || []);

        if (progressError) throw progressError;

        // 3. Criteria: 100% completion
        const isEligible = totalUnits !== null && completedUnits !== null && completedUnits >= totalUnits && totalUnits > 0;

        if (isEligible) {
            // Get course info for certificate
            const { data: course } = await insforge.database
                .from('courses')
                .select('title')
                .eq('id', courseId)
                .single();

            // Check if certificate already exists
            const { data: existing } = await insforge.database
                .from('certificates')
                .select('id')
                .eq('user_id', userId)
                .eq('course_title', course?.title)
                .maybeSingle();

            if (!existing) {
                // Issue Certificate
                await insforge.database
                    .from('certificates')
                    .insert([{
                        user_id: userId,
                        course_title: course?.title,
                        certificate_id: `LT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
                    }]);

                return { eligible: true, issued: true };
            }
            return { eligible: true, issued: false };
        }

        return { eligible: false, issued: false };
    } catch (error) {
        console.error('Error checking certificate eligibility:', error);
        return { eligible: false, issued: false, error };
    }
};
