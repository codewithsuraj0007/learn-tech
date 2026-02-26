import React from 'react';

interface GlowBadgeProps {
    children: React.ReactNode;
    variant?: 'green' | 'blue' | 'warning' | 'danger';
    className?: string;
}

const GlowBadge: React.FC<GlowBadgeProps> = ({
    children,
    variant = 'green',
    className = '',
}) => {
    return (
        <span className={`glow-badge glow-badge-${variant} ${className}`}>
            {children}
        </span>
    );
};

export default GlowBadge;
