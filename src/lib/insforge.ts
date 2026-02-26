import { createClient } from '@insforge/sdk';

export const insforge = createClient({
    baseUrl: import.meta.env.VITE_INSFORGE_BASE_URL,
    anonKey: import.meta.env.VITE_INSFORGE_ANON_KEY,
});

// Helper for native InsForge REST API calls
export const nativeFetch = async (path: string, options: RequestInit = {}) => {
    const baseUrl = import.meta.env.VITE_INSFORGE_BASE_URL;
    const key = import.meta.env.VITE_INSFORGE_ANON_KEY;
    const url = `${baseUrl}/api/database${path}`;

    return fetch(url, {
        ...options,
        headers: {
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });
};
// Helper for native InsForge Function calls
export const nativeInvoke = async (slug: string, options: { body?: any } = {}) => {
    const baseUrl = import.meta.env.VITE_INSFORGE_BASE_URL;
    const key = import.meta.env.VITE_INSFORGE_ANON_KEY;
    const url = `${baseUrl}/functions/${slug}`;

    return fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(options.body || {}),
    });
};
