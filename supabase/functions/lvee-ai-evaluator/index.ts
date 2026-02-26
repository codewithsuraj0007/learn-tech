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

    // Badge IDs
    const BADGE_MEDIUM = '9e9ce284-591a-4953-894b-2513c5d9bc4d';
    const BADGE_HARD = '6415e455-1e35-4f3a-a9e7-6456c5e7226a';

    try {
        const body = await request.json().catch(() => ({}));
        const { submission_id } = body;
        if (!submission_id) throw new Error('submission_id is required');

        console.log(`[LVEE-AI] Evaluating submission: ${submission_id}`);

        // 1. Fetch submission
        const subResp = await fetch(`${API_BASE}/records/submissions?id=eq.${submission_id}`, {
            headers: { 'Authorization': `Bearer ${PROJECT_KEY}` }
        });

        if (!subResp.ok) throw new Error(`Fetch Submission Error: ${subResp.status}`);
        const subData = await subResp.json();
        const submission = subData[0];
        if (!submission) throw new Error('Submission not found');

        // 2. Fetch challenge context
        let context = null;
        if (submission.challenge_id) {
            const chResp = await fetch(`${API_BASE}/records/challenges?id=eq.${submission.challenge_id}`, {
                headers: { 'Authorization': `Bearer ${PROJECT_KEY}` }
            });
            if (chResp.ok) {
                const chData = await chResp.json();
                context = chData[0];
            }
        } else if (submission.internship_task_id) {
            const taskResp = await fetch(`${API_BASE}/records/internship_tasks?id=eq.${submission.internship_task_id}`, {
                headers: { 'Authorization': `Bearer ${PROJECT_KEY}` }
            });
            if (taskResp.ok) {
                const taskData = await taskResp.json();
                context = taskData[0];
            }
        }

        if (!context) throw new Error('Could not find challenge/task context');

        // 3. AI Analysis
        console.log('[LVEE-AI] Calling AI...');
        const prompt = `
        System: You are an expert code reviewer and technical interviewer for LearnTech.
        
        Task: Evaluate the following student submission for the challenge: "${context.title}".
        
        Challenge Context:
        - Description: ${context.description}
        - Constraints: ${context.constraints}
        
        Student Submission (Code):
        \`\`\`
        ${submission.content}
        \`\`\`
        
        Evaluation Criteria:
        1. Correctness: Does the code solve the problem accurately?
        2. Efficiency: Does it respect the time/space constraints?
        3. Code Quality: Is the code clean, readable, and following best practices?
        
        Return exactly this JSON structure:
        {
          "score": number (0-100),
          "feedback": "Concise summary of performance and areas for improvement",
          "missing_features": ["item1", "item2"],
          "optimizations": ["item1", "item2"],
          "time_complexity": "e.g., O(n)",
          "space_complexity": "e.g., O(1)",
          "constraints_analysis": "Comment on whether it meets the complexity constraints",
          "skill_gap_analysis": {
            "concepts_to_learn": ["concept1", "concept2"],
            "depth_rating": number (1-10)
          }
        }
        
        Strict Instruction: If the code is incomplete, has logic errors, or doesn't solve the core problem, the score MUST be below 70.
        `;

        const aiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://insforge.app',
                'X-Title': 'LearnTech AI Evaluator'
            },
            body: JSON.stringify({
                model: 'google/gemini-2.0-flash-001',
                messages: [{ role: 'user', content: prompt }],
                response_format: { type: 'json_object' }
            })
        });

        if (!aiResponse.ok) throw new Error(`AI Request Failed: ${aiResponse.status}`);
        const aiData = await aiResponse.json();
        const evaluation = JSON.parse(aiData.choices[0].message.content);

        // 4. Store Evaluation
        console.log('[LVEE-AI] Saving evaluation...');
        await fetch(`${API_BASE}/records/evaluations`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${PROJECT_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify([{
                submission_id,
                score: evaluation.score,
                feedback: evaluation.feedback,
                missing_features: evaluation.missing_features,
                optimizations: evaluation.optimizations,
                time_complexity: evaluation.time_complexity,
                space_complexity: evaluation.space_complexity,
                constraints_analysis: evaluation.constraints_analysis,
                skill_gap_analysis: evaluation.skill_gap_analysis
            }])
        });

        // 5. Update status
        const newStatus = evaluation.score >= 70 ? 'completed' : 'failed';
        await fetch(`${API_BASE}/records/submissions?id=eq.${submission_id}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${PROJECT_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        // 6. Award XP and Badges
        if (newStatus === 'completed') {
            // XP
            await fetch(`${API_BASE}/records/xp_history`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${PROJECT_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify([{
                    user_id: submission.user_id,
                    xp_gained: context.xp_reward || 50,
                    source: 'challenge'
                }])
            });

            // Automatic Badges for Medium/Hard
            const rawDiff = context.difficulty || '';
            const diff = rawDiff.trim().toLowerCase();
            console.log(`[LVEE-AI] Challenge Difficulty: "${rawDiff}" -> normalized: "${diff}"`);

            let awardedBadgeId = null;
            if (diff === 'medium') awardedBadgeId = BADGE_MEDIUM;
            else if (diff === 'hard') awardedBadgeId = BADGE_HARD;

            let badgeAwarded = null;
            if (awardedBadgeId) {
                console.log(`[LVEE-AI] Awarding badge ID: ${awardedBadgeId} to user: ${submission.user_id}`);
                const badgeResp = await fetch(`${API_BASE}/records/user_badges`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${PROJECT_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify([{
                        user_id: submission.user_id,
                        badge_id: awardedBadgeId
                    }])
                });

                if (badgeResp.ok) {
                    console.log(`[LVEE-AI] Badge successfully awarded!`);
                    badgeAwarded = awardedBadgeId;
                } else {
                    const badgeErr = await badgeResp.text();
                    console.error(`[LVEE-AI] Badge Award Failed: ${badgeResp.status} - ${badgeErr}`);
                }
            } else {
                console.log(`[LVEE-AI] No badge awarded for difficulty: ${diff}`);
            }

            return new Response(JSON.stringify({ success: true, evaluation, badgeAwarded }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify({ success: true, evaluation }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        console.error('[LVEE-AI] ERROR:', error.message);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}
