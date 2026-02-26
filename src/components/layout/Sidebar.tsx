import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Code2,
    BookOpen,
    Trophy,
    FileText,
    Award,
    BrainCircuit,
    Settings,
    BarChart3,
    UserCircle,
    Briefcase,
    Video,
    Zap,
} from 'lucide-react';

const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
    { icon: Code2, label: 'Challenges', to: '/dashboard/challenges' },
    { icon: BookOpen, label: 'Courses', to: '/dashboard/courses' },
    { icon: Trophy, label: 'Leaderboard', to: '/dashboard/leaderboard' },
    { icon: BarChart3, label: 'Analytics', to: '/dashboard/analytics' },
    { icon: UserCircle, label: 'Profile', to: '/dashboard/profile' },
    { icon: FileText, label: 'Resume', to: '/dashboard/resume' },
    { icon: Briefcase, label: 'Marketplace', to: '/dashboard/marketplace' },
    { icon: Trophy, label: 'Hackathon Arena', to: '/dashboard/hackathon-arena' },
    { icon: Video, label: 'AI Interview', to: '/dashboard/interview-simulator' },
    { icon: Zap, label: 'Career AI', to: '/dashboard/career-predictor' },
    { icon: Award, label: 'Certificates', to: '/dashboard/certificates' },
    { icon: BrainCircuit, label: 'AI Assistant', to: '/dashboard/ai-assistant' },
];

const Sidebar: React.FC = () => {
    return (
        <motion.aside
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
            className="fixed left-0 top-0 h-screen w-64 bg-lt-secondary/80 backdrop-blur-xl border-r border-white/[0.06] z-40 flex flex-col"
        >
            {/* Logo */}
            <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/[0.06]">
                <img src="/favicon.svg" alt="LearnTech" className="w-8 h-8" />
                <div>
                    <span className="font-heading text-sm font-bold text-lt-text tracking-tight">
                        Learn<span className="text-lt-green">Tech</span>
                    </span>
                    <span className="block text-[0.5rem] text-lt-text-muted font-heading tracking-[0.15em] uppercase -mt-0.5">
                        ERP Console
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {sidebarItems.map((item) => (
                    <NavLink
                        key={item.label}
                        to={item.to}
                        end={item.to === '/dashboard'}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lt-md text-sm font-medium transition-all duration-200 group ${isActive
                                ? 'bg-lt-green/10 text-lt-green border border-lt-green/20 shadow-glow'
                                : 'text-lt-text-secondary hover:text-lt-text hover:bg-white/[0.03]'
                            }`
                        }
                    >
                        <item.icon size={18} className="flex-shrink-0" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Settings */}
            <div className="px-3 py-4 border-t border-white/[0.06]">
                <NavLink
                    to="/dashboard/settings"
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-lt-md text-sm font-medium transition-all duration-200 ${isActive
                            ? 'bg-lt-green/10 text-lt-green border border-lt-green/20'
                            : 'text-lt-text-secondary hover:text-lt-text hover:bg-white/[0.03]'
                        }`
                    }
                >
                    <Settings size={18} />
                    <span>Settings</span>
                </NavLink>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
