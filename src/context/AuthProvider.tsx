import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { insforge } from '../lib/insforge';

/* ── Types ── */
interface AuthUser {
    id: string;
    email: string;
    emailVerified: boolean;
    profile: { name?: string; avatar_url?: string;[key: string]: unknown } | null;
}

interface AuthContextValue {
    user: AuthUser | null;
    isLoaded: boolean;
    isSignedIn: boolean;
    accessToken: string | null;
    signOut: () => Promise<void>;
    refreshSession: () => Promise<void>;
    setSession: (session: { user: AuthUser; accessToken: string } | null) => void;
}

const AuthContext = createContext<AuthContextValue>({
    user: null,
    isLoaded: false,
    isSignedIn: false,
    accessToken: null,
    signOut: async () => { },
    refreshSession: async () => { },
    setSession: () => { },
});

/* ── Hook ── */
export const useAuth = () => useContext(AuthContext);

/* ── Provider ── */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    /* Restore session on mount */
    const refreshSession = useCallback(async () => {
        try {
            const { data, error } = await insforge.auth.getCurrentSession();

            if (error) {
                console.warn('[Auth] Session restore failed:', error.message);
                setUser(null);
                setAccessToken(null);
                return;
            }

            if (data?.session) {
                setUser(data.session.user as AuthUser);
                setAccessToken(data.session.accessToken);
            } else {
                setUser(null);
                setAccessToken(null);
            }
        } catch (err) {
            console.error('[Auth] Unexpected error restoring session:', err);
            setUser(null);
            setAccessToken(null);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    useEffect(() => {
        refreshSession();
    }, [refreshSession]);

    /* Sign out */
    const signOut = useCallback(async () => {
        try {
            await insforge.auth.signOut();
        } catch (err) {
            console.error('[Auth] Sign out error:', err);
        } finally {
            setUser(null);
            setAccessToken(null);
        }
    }, []);

    const setSession = useCallback((session: { user: any; accessToken: string } | null) => {
        if (session) {
            setUser(session.user);
            setAccessToken(session.accessToken);
        } else {
            setUser(null);
            setAccessToken(null);
        }
        setIsLoaded(true);
    }, []);

    const value: AuthContextValue = {
        user,
        isLoaded,
        isSignedIn: !!user && !!accessToken,
        accessToken,
        signOut,
        refreshSession: async () => {
            await refreshSession();
            return Promise.resolve();
        },
        setSession,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
