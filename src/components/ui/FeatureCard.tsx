import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface FeatureCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
    icon: LucideIcon;
    title: string;
    description: string;
    tag?: string;
    className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
    icon: Icon,
    title,
    description,
    tag,
    className = '',
    ...props
}) => {
    return (
        <motion.div
            className={`glass-card p-6 group cursor-pointer relative overflow-hidden ${className}`}
            whileHover={{ scale: 1.03, y: -4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            {...props}
        >
            {/* Hover gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-lt-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10">
                <div className="w-12 h-12 rounded-lt-md bg-lt-green/10 border border-lt-green/20 flex items-center justify-center mb-4 group-hover:shadow-glow transition-shadow duration-300">
                    <Icon size={22} className="text-lt-green" />
                </div>

                <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-heading text-base font-bold text-lt-text">{title}</h3>
                    {tag && (
                        <span className="glow-badge glow-badge-green text-[0.6rem]">{tag}</span>
                    )}
                </div>

                <p className="text-sm text-lt-text-secondary leading-relaxed">{description}</p>
            </div>

            {/* Bottom glow line */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-lt-green/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </motion.div>
    );
};

export default FeatureCard;
