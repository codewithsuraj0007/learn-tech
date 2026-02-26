import React from 'react';

interface XPProgressBarProps {
    current: number;
    max: number;
    level: number;
    className?: string;
}

const XPProgressBar: React.FC<XPProgressBarProps> = ({
    current,
    max,
    level,
    className = '',
}) => {
    const percentage = Math.min((current / max) * 100, 100);

    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-lt-green/10 border border-lt-green/20 flex items-center justify-center">
                    <span className="text-xs font-heading font-bold text-lt-green">{level}</span>
                </div>
            </div>
            <div className="flex-1">
                <div className="xp-bar-track">
                    <div className="xp-bar-fill" style={{ width: `${percentage}%` }} />
                </div>
            </div>
            <span className="text-xs font-heading font-semibold text-lt-text-secondary whitespace-nowrap">
                {current.toLocaleString()} / {max.toLocaleString()} XP
            </span>
        </div>
    );
};

export default XPProgressBar;
