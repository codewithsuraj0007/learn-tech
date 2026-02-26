import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import XPProgressBar from '../ui/XPProgressBar';
import { Bell, Search, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import { useUserProfile } from '../../hooks/useUserProfile';

const DashboardLayout: React.FC = () => {
    const { user, signOut } = useAuth();
    const { profile } = useUserProfile();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/login', { replace: true });
    };

    /* User initials for avatar */
    const initials = user?.profile?.name
        ? user.profile.name.charAt(0).toUpperCase()
        : user?.email?.charAt(0).toUpperCase() || '?';

    return (
        <div className="min-h-screen bg-lt-primary">
            <Sidebar />

            {/* Main content area */}
            <div className="ml-64">
                {/* Top bar */}
                <header className="sticky top-0 z-30 h-16 px-6 flex items-center justify-between border-b border-white/[0.06] bg-lt-primary/80 backdrop-blur-xl">
                    {/* Search */}
                    <div className="flex items-center gap-3 flex-1 max-w-md">
                        <div className="relative w-full">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-lt-text-muted" />
                            <input
                                type="text"
                                placeholder="Search courses, challenges..."
                                className="w-full pl-9 pr-4 py-2 text-sm bg-white/[0.03] border border-white/[0.06] rounded-lt-md text-lt-text placeholder:text-lt-text-muted focus:outline-none focus:border-lt-green/30 focus:shadow-glow transition-all duration-200"
                                style={{ fontFamily: 'var(--font-code)' }}
                            />
                        </div>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-4">
                        <XPProgressBar
                            current={profile?.xp || 0}
                            max={100}
                            level={profile?.level || 1}
                            className="hidden lg:flex w-48"
                        />

                        {/* Notifications */}
                        <button className="relative p-2 rounded-lt-md text-lt-text-muted hover:text-lt-green hover:bg-white/[0.03] transition-all duration-200">
                            <Bell size={18} />
                        </button>

                        {/* User avatar + name */}
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lt-green/20 to-lt-blue/20 border border-white/10 flex items-center justify-center text-xs font-bold text-lt-green cursor-pointer hover:shadow-glow transition-shadow duration-200">
                                {initials}
                            </div>
                            <span className="text-xs text-lt-text-secondary hidden xl:block max-w-[100px] truncate">
                                {user?.profile?.name || user?.email || 'User'}
                            </span>
                        </div>

                        {/* Sign out */}
                        <button
                            onClick={handleSignOut}
                            className="p-2 rounded-lt-md text-lt-text-muted hover:text-lt-danger hover:bg-white/[0.03] transition-all duration-200"
                            title="Sign out"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
