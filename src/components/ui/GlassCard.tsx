import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<'div'> {
    children: React.ReactNode;
    className?: string;
    hoverGlow?: boolean;
    noPadding?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({
    children,
    className = '',
    hoverGlow = true,
    noPadding = false,
    ...props
}) => {
    return (
        <motion.div
            className={`glass-card ${noPadding ? '' : 'p-6'} ${className}`}
            whileHover={hoverGlow ? { scale: 1.01, y: -2 } : undefined}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            {...props}
        >
            {children}
        </motion.div>
    );
};

export default GlassCard;
