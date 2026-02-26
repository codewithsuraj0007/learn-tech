import React from 'react';
import { Trophy, TrendingUp } from 'lucide-react';

interface LeaderboardRowProps {
    rank: number;
    name: string;
    xp: number;
    level: number | string;
    avatar?: string;
    isCurrentUser?: boolean;
    className?: string;
}

const rankStyles: Record<number, string> = {
    1: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    2: 'text-gray-300 bg-gray-300/10 border-gray-300/30',
    3: 'text-amber-600 bg-amber-600/10 border-amber-600/30',
};

const LeaderboardRow: React.FC<LeaderboardRowProps> = ({
    rank,
    name,
    xp,
    level,
    isCurrentUser = false,
    className = '',
}) => {
    const isTopThree = rank <= 3;
    const rankStyle = rankStyles[rank] || 'text-lt-text-muted bg-white/5 border-white/10';

    return (
        <div
            className={`flex items-center gap-3 px-4 py-3 rounded-lt-md transition-all duration-200 ${isCurrentUser
                ? 'bg-lt-green/5 border border-lt-green/20'
                : 'hover:bg-white/[0.03]'
                } ${className}`}
        >
            {/* Rank badge */}
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-heading font-bold border ${rankStyle}`}>
                {isTopThree ? <Trophy size={14} /> : rank}
            </div>

            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lt-green/20 to-lt-blue/20 border border-white/10 flex items-center justify-center text-xs font-bold text-lt-green">
                {name.charAt(0).toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${isCurrentUser ? 'text-lt-green' : 'text-lt-text'}`}>
                    {name}
                    {isCurrentUser && <span className="text-xs text-lt-green/60 ml-1">(You)</span>}
                </p>
                <p className="text-xs text-lt-text-muted">{typeof level === 'number' ? `Level ${level}` : level}</p>
            </div>

            {/* XP */}
            <div className="flex items-center gap-1 text-sm font-heading font-bold text-lt-green">
                <TrendingUp size={12} />
                {xp.toLocaleString()} XP
            </div>
        </div>
    );
};

export default LeaderboardRow;
