import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';

/* ── Loading skeleton (shown while auth state is resolving) ── */
const AuthLoadingSkeleton: React.FC = () => (
    <div className="min-h-screen bg-lt-primary flex items-center justify-center">
        <div className="text-center">
            <div className="w-12 h-12 rounded-lt-lg bg-lt-green/10 border border-lt-green/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
                <div className="w-5 h-5 border-2 border-lt-green border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-sm text-lt-text-muted font-code">Restoring session...</p>
        </div>
    </div>
);

/* ── Protected Route ── */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isLoaded, isSignedIn } = useAuth();
    const location = useLocation();

    /* Still loading auth state → skeleton */
    if (!isLoaded) {
        return <AuthLoadingSkeleton />;
    }

    /* Not signed in → redirect to login (save intended path to prevent loops) */
    if (!isSignedIn) {
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
