import { createClient } from 'npm:@supabase/supabase-js@2';

export default async function (request: Request) {
    const INSFORGE_URL = 'https://nh7umfyf.us-east.insforge.app';
    const INSFORGE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyNjE0NzV9.c9rRnhl7LmJjqKnKVxaAW8395yMtidykcgC6K-hhGEw';

    const baseUrl = Deno.env.get('INSFORGE_BASE_URL') || Deno.env.get('VITE_INSFORGE_BASE_URL') || INSFORGE_URL;
    const anonKey = Deno.env.get('INSFORGE_ANON_KEY') || Deno.env.get('VITE_INSFORGE_ANON_KEY') || INSFORGE_KEY;
    const youtubeKey = Deno.env.get('YOUTUBE_API_KEY');

    const supabase = createClient(baseUrl, anonKey);

    try {
        console.log(`[LVEE-SYNC] Starting sync for ${baseUrl}`);
        // Sync logic would go here...

        return new Response(JSON.stringify({ success: true, message: 'Sync started' }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error: any) {
        console.error('[LVEE-SYNC] ERROR:', error);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            status: 500
        });
    }
}
