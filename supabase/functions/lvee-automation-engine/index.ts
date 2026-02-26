export default async function (request: Request) {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    };

    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders });
    }

    const API_BASE = 'https://nh7umfyf.us-east.insforge.app/api/database';
    const PROJECT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyNjE0NzV9.c9rRnhl7LmJjqKnKVxaAW8395yMtidykcgC6K-hhGEw';
    const OPENROUTER_KEY = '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';

    try {
        const body = await request.json().catch(() => ({}));
        const { type = 'daily_content' } = body;

        console.log(`[LVEE-AUTO] Generating content type: ${type}`);

        let prompt = '';
        let targetTable = '';

        if (type === 'daily_content') {
            targetTable = 'challenges';
            prompt = `
            System: You are a senior software architect at LearnTech.
            
            Task: Generate 3 high-quality, production-level coding challenges for the platform.
            One must be 'Easy', one 'Medium', and one 'Hard'.
            
            Each challenge must include:
            - title: Clear and professional
            - description: Detailed real-world scenario
            - difficulty: One of ['Easy', 'Medium', 'Hard']
            - category: One of ['Frontend', 'Backend', 'Fullstack', 'Algorithm', 'DevOps']
            - starter_code: Functional boilerpate
            - constraints: Technical limits (Time: 1s, Memory: 256MB, etc.)
            - xp_reward: (Easy: 20, Medium: 50, Hard: 100)
            - estimated_time: e.g. "45 mins"
            
            Return ONLY a valid JSON object with a 'challenges' array.
            `;
        } else if (type === 'internship_task') {
            targetTable = 'internship_tasks';
            prompt = `
            System: You are an Engineering Manager at LearnTech.
            
            Task: Generate 2 production-quality internship tasks. These should simulate real work in a startup environment.
            
            Each task must include:
            - title: Work ticket style title
            - description: Business requirement and technical specification
            - difficulty: One of ['Medium', 'Hard']
            - xp_reward: 150
            - constraints: "Must use efficient algorithms, proper error handling, and documentation."
            
            Return ONLY a valid JSON object with a 'tasks' array.
            `;
        }

        const aiResp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://insforge.app',
                'X-Title': 'LearnTech Automation Engine'
            },
            body: JSON.stringify({
                model: 'google/gemini-2.0-flash-001',
                messages: [{ role: 'user', content: prompt }],
                response_format: { type: 'json_object' }
            })
        });

        if (!aiResp.ok) throw new Error(`AI Request Failed: ${aiResp.status}`);
        const aiData = await aiResp.json();
        const generated = JSON.parse(aiData.choices[0].message.content);
        const records = generated.challenges || generated.tasks || [];

        if (records.length > 0) {
            console.log(`[LVEE-AUTO] Storing ${records.length} records into ${targetTable}`);

            // Add expiry for challenges
            const prepared = records.map((r: any) => ({
                ...r,
                expires_at: targetTable === 'challenges' ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null
            }));

            const storeResp = await fetch(`${API_BASE}/records/${targetTable}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${PROJECT_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(prepared)
            });

            if (!storeResp.ok) {
                const errText = await storeResp.text();
                throw new Error(`Store failed: ${errText}`);
            }
        }

        return new Response(JSON.stringify({ success: true, count: records.length }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        console.error('[LVEE-AUTO] ERROR:', error.message);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}
