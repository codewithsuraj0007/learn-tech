import { createClient } from '@insforge/sdk';

// Production-ready API configuration using environment variables
const API_BASE_URL = import.meta.env.VITE_INSFORGE_BASE_URL || 'https://nh7umfyf.us-east.insforge.app';
const API_ANON_KEY = import.meta.env.VITE_INSFORGE_ANON_KEY || 'ik_16aca514aeade4119f91cab6cb46ca3a';

export const insforge = createClient({
    baseUrl: API_BASE_URL,
    anonKey: API_ANON_KEY,
});

// Helper for native InsForge REST API calls
export const nativeFetch = async (path: string, options: RequestInit = {}) => {
    const url = `${API_BASE_URL}/api/database${path}`;

    return fetch(url, {
        ...options,
        headers: {
            'Authorization': `Bearer ${API_ANON_KEY}`,
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });
};
// Helper for native InsForge Function calls
export const nativeInvoke = async (slug: string, options: { body?: any } = {}) => {
    const url = `${API_BASE_URL}/functions/${slug}`;

    return fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${API_ANON_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(options.body || {}),
    });
};
