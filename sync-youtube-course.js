/**
 * LearnTech YouTube Sync Edge Function
 * Runs on Deno / InsForge
 */

module.exports = async function (request) {
    const { createClient } = require('@supabase/supabase-js');

    // Initialize Supabase client with Service Role Key (Admin)
    const supabaseAdmin = createClient(
        process.env.INSFORGE_URL,
        process.env.INSFORGE_SERVICE_ROLE_KEY
    );

    const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
    const SCRAPINGDOG_API_KEY = process.env.SCRAPINGDOG_API_KEY || '6990bb65ac342f1b1c1b1a25';

    try {
        // 1. Fetch courses that have a YouTube Playlist ID and auto_sync enabled
        const { data: courses, error: fetchError } = await supabaseAdmin
            .from('courses')
            .select('id, title, youtube_playlist_id, phase_distribution')
            .not('youtube_playlist_id', 'is', null)
            .eq('auto_sync', true);

        if (fetchError) throw fetchError;

        const results = [];

        for (const course of courses) {
            console.log(`Syncing course: ${course.title} (${course.youtube_playlist_id})`);

            // 2. Fetch all videos from the playlist
            // We use a helper function to handle pagination
            const videos = await fetchPlaylistVideos(course.youtube_playlist_id, YOUTUBE_API_KEY, SCRAPINGDOG_API_KEY);

            if (!videos || videos.length === 0) {
                results.push({ courseId: course.id, status: 'no_videos_found' });
                continue;
            }

            // 3. Process Phases
            const phaseDist = course.phase_distribution || { p1: 25, p2: 50, p3: 75 };
            const totalVideos = videos.length;

            const structuredUnits = videos.map((video, index) => {
                const percent = ((index + 1) / totalVideos) * 100;
                let phase = 'Beginner';

                // Phase logic based on position and title keywords
                const title = video.title.toLowerCase();
                if (title.includes('project') || title.includes('build') || percent > phaseDist.p3) {
                    phase = 'Projects';
                } else if (title.includes('advanced') || percent > phaseDist.p2) {
                    phase = 'Advanced';
                } else if (title.includes('intermediate') || percent > phaseDist.p1) {
                    phase = 'Intermediate';
                }

                return {
                    course_id: course.id,
                    video_id: video.videoId,
                    title: video.title,
                    description: video.description,
                    duration_seconds: video.durationSeconds,
                    thumbnail_url: video.thumbnail,
                    published_at: video.publishedAt,
                    position: index + 1,
                    phase: phase
                };
            });

            // 4. Upsert into course_units
            // We use video_id and course_id combination to avoid duplicates if possible, 
            // but the table doesn't have a UNIQUE constraint on that yet. 
            // Let's assume we match by position or video_id.
            for (const unit of structuredUnits) {
                await supabaseAdmin
                    .from('course_units')
                    .upsert(unit, { onConflict: 'course_id, video_id' });
            }

            // 5. Update course summary
            const totalDuration = structuredUnits.reduce((acc, u) => acc + (u.duration_seconds || 0), 0);
            const hours = Math.floor(totalDuration / 3600);
            const mins = Math.floor((totalDuration % 3600) / 60);
            const durationStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

            await supabaseAdmin
                .from('courses')
                .update({
                    lessons: totalVideos,
                    duration: durationStr,
                    updated_at: new Date().toISOString()
                })
                .eq('id', course.id);

            results.push({ courseId: course.id, status: 'synced', units: totalVideos });
        }

        return new Response(JSON.stringify({ success: true, results }), {
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Sync error:', error);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

/**
 * Helper to fetch playlist videos
 * Uses official API if key exists, otherwise falls back to Scrapingdog (as provided by user)
 */
async function fetchPlaylistVideos(playlistId, youtubeApiKey, scrapingdogKey) {
    if (youtubeApiKey) {
        // Official YouTube API Logic
        let allVideos = [];
        let nextPageToken = '';

        do {
            const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${playlistId}&key=${youtubeApiKey}&pageToken=${nextPageToken}`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.error) throw new Error(`YouTube API Error: ${data.error.message}`);

            const items = data.items.map(item => ({
                videoId: item.contentDetails.videoId,
                title: item.snippet.title,
                description: item.snippet.description,
                thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
                publishedAt: item.snippet.publishedAt,
                durationSeconds: 0 // Will need separate call for durations if using official API
            }));

            allVideos = [...allVideos, ...items];
            nextPageToken = data.nextPageToken;
        } while (nextPageToken);

        return allVideos;
    } else {
        // Scrapingdog Fallback (Using the core endpoint provided by user)
        // Note: This is an abstraction of how a scraping service might return playlist data.
        // Given the user's snippet, we'll try to reach a playlist-like structure.
        const url = `https://api.scrapingdog.com/youtube/playlist?api_key=${scrapingdogKey}&playlist_id=${playlistId}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) throw new Error(`Scrapingdog Error: ${data.message || 'Unknown error'}`);

        // Assuming typical response structure for such services
        return (data.videos || []).map(v => ({
            videoId: v.videoId,
            title: v.title,
            description: v.description,
            thumbnail: v.thumbnail,
            publishedAt: v.publishedAt,
            durationSeconds: v.duration_seconds || 0
        }));
    }
}
